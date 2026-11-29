"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import styles from "./page.module.css";

const MAX_JWT_CHARS = 64_000;
const MAX_JSON_CHARS = 256_000;
const MAX_CONVERTER_CHARS = 256_000;
const MAX_HASH_CHARS = 1_000_000;

type Base = 2 | 8 | 10 | 16;
type ByteFormat = "text" | "hex" | "binary" | "base64" | "base64url";
type ToolId = "number" | "bytes" | "hash" | "jwt" | "json" | "timestamp" | "uuid" | "url" | "filehash";
type Category = "all" | "number" | "encoding" | "security" | "data" | "developer";
type DecodedToken = { header: Record<string, unknown>; payload: Record<string, unknown>; signature: string };

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function decodeJwt(value: string): DecodedToken {
  const token = value.trim();
  if (token.length > MAX_JWT_CHARS) throw new Error("too_large");
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) throw new Error("invalid");
  const header: unknown = JSON.parse(decodeBase64Url(parts[0]));
  const payload: unknown = JSON.parse(decodeBase64Url(parts[1]));
  if (!header || typeof header !== "object" || Array.isArray(header)) throw new Error("invalid");
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("invalid");
  return { header: header as Record<string, unknown>, payload: payload as Record<string, unknown>, signature: parts[2] };
}

function formatTimestamp(value: unknown, locale: string): string | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const date = new Date(value * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }).format(date);
}

function parseInteger(value: string, base: Base): bigint {
  const input = value.trim().replaceAll("_", "");
  if (!input || input.length > 4096) throw new Error("invalid");
  const negative = input.startsWith("-");
  const positive = input.startsWith("+");
  let digits = negative || positive ? input.slice(1) : input;
  const prefixes: Record<Base, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };
  const prefix = prefixes[base];
  if (prefix && digits.toLowerCase().startsWith(prefix)) digits = digits.slice(2);
  if (!digits) throw new Error("invalid");
  const alphabet = "0123456789abcdef";
  for (const char of digits.toLowerCase()) {
    const digit = alphabet.indexOf(char);
    if (digit < 0 || digit >= base) throw new Error("invalid");
  }
  const parsed = BigInt(prefix + digits);
  return negative ? -parsed : parsed;
}

function formatInteger(value: bigint, base: Base): string {
  const raw = value.toString(base);
  if (base !== 2 && base !== 16) return raw;
  const negative = raw.startsWith("-");
  const digits = negative ? raw.slice(1) : raw;
  const grouped = digits.replace(/\B(?=(.{4})+$)/g, " ");
  return (negative ? "-" : "") + (base === 16 ? grouped.toUpperCase() : grouped);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function decodeBytes(value: string, format: ByteFormat): Uint8Array {
  if (value.length > MAX_CONVERTER_CHARS) throw new Error("too_large");
  if (format === "text") return new TextEncoder().encode(value);
  if (format === "hex") {
    const normalized = value.replace(/0x/gi, "").replace(/[\s,:-]/g, "");
    if (!normalized || normalized.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(normalized)) throw new Error("invalid");
    const bytes = new Uint8Array(normalized.length / 2);
    for (let i = 0; i < normalized.length; i += 2) bytes[i / 2] = Number.parseInt(normalized.slice(i, i + 2), 16);
    return bytes;
  }
  if (format === "binary") {
    const normalized = value.replace(/0b/gi, "").replace(/[\s,:-]/g, "");
    if (!normalized || normalized.length % 8 !== 0 || !/^[01]+$/.test(normalized)) throw new Error("invalid");
    const bytes = new Uint8Array(normalized.length / 8);
    for (let i = 0; i < normalized.length; i += 8) bytes[i / 8] = Number.parseInt(normalized.slice(i, i + 8), 2);
    return bytes;
  }
  let normalized = value.replace(/\s/g, "");
  if (format === "base64url") normalized = normalized.replace(/-/g, "+").replace(/_/g, "/");
  if (!normalized || !/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) throw new Error("invalid");
  normalized = normalized.replace(/=+$/, "");
  if (normalized.length % 4 === 1) throw new Error("invalid");
  normalized = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function encodeBytes(bytes: Uint8Array, format: ByteFormat): string {
  if (format === "text") return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (format === "hex") return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ");
  if (format === "binary") return Array.from(bytes, (byte) => byte.toString(2).padStart(8, "0")).join(" ");
  if (format === "base64url") return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return bytesToBase64(bytes);
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const toolIds: ToolId[] = ["number", "bytes", "hash", "jwt", "json", "timestamp", "uuid", "url", "filehash"];

export default function LabPage() {
  const t = useTranslations("Lab");
  const locale = useLocale();
  const dateLocale = locale === "ru" ? "ru-RU" : locale === "uz" ? "uz-UZ" : "en-US";

  const [search, setSearch] = useState("");
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<ToolId | null>(null);
  const [timestampInput, setTimestampInput] = useState("1795950000");
  const [uuidOutput, setUuidOutput] = useState("");
  const [urlInput, setUrlInput] = useState("https://example.com:8443/path?query=value#section");
  const [hashFile, setHashFile] = useState<File | null>(null);
  const [fileHashOutput, setFileHashOutput] = useState("");
  const [fileHashError, setFileHashError] = useState<"fileTooLarge" | "hashUnavailable" | "hashFailed" | null>(null);
  const [fileHashBusy, setFileHashBusy] = useState(false);
  const [category, setCategory] = useState<Category>("all");
  const [numberInput, setNumberInput] = useState("255");
  const [numberBase, setNumberBase] = useState<Base>(10);
  const [bytesInput, setBytesInput] = useState("Hello, world!");
  const [bytesFrom, setBytesFrom] = useState<ByteFormat>("text");
  const [bytesTo, setBytesTo] = useState<ByteFormat>("hex");
  const [hashInput, setHashInput] = useState("");
  const [hashAlgorithm, setHashAlgorithm] = useState<"SHA-256" | "SHA-384" | "SHA-512">("SHA-256");
  const [hashOutput, setHashOutput] = useState("");
  const [hashError, setHashError] = useState<"hashTooLarge" | "hashUnavailable" | "hashFailed" | null>(null);
  const [hashBusy, setHashBusy] = useState(false);
  const [token, setToken] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonResult, setJsonResult] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<"jsonInvalid" | "jsonTooLarge" | null>(null);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!catalogOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCatalogOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [catalogOpen]);

  const numberResult = useMemo(() => {
    if (!numberInput.trim()) return { value: null, error: false };
    try { return { value: parseInteger(numberInput, numberBase), error: false }; }
    catch { return { value: null, error: true }; }
  }, [numberInput, numberBase]);

  const bytesResult = useMemo(() => {
    if (!bytesInput) return { value: "", error: false };
    try { return { value: encodeBytes(decodeBytes(bytesInput, bytesFrom), bytesTo), error: false }; }
    catch { return { value: "", error: true }; }
  }, [bytesInput, bytesFrom, bytesTo]);

  const jwtResult = useMemo(() => {
    if (!submitted || !token.trim()) return null;
    try { return { value: decodeJwt(token), error: null as "tooLarge" | "invalid" | null }; }
    catch (error) {
      return { value: null, error: (error instanceof Error && error.message === "too_large" ? "tooLarge" : "invalid") as "tooLarge" | "invalid" };
    }
  }, [submitted, token]);

  const toolMetadata: Record<ToolId, { title: string; short: string; description: string }> = {
    number: { title: t("tool.numberTitle"), short: t("tool.numberShort"), description: t("tool.numberDescription") },
    bytes: { title: t("tool.bytesTitle"), short: t("tool.bytesShort"), description: t("tool.bytesDescription") },
    hash: { title: t("tool.hashTitle"), short: t("tool.hashShort"), description: t("tool.hashDescription") },
    jwt: { title: t("tool.jwtTitle"), short: t("tool.jwtShort"), description: t("tool.jwtDescription") },
    json: { title: t("tool.jsonTitle"), short: t("tool.jsonShort"), description: t("tool.jsonDescription") },
    timestamp: { title: t("tool.timestampTitle"), short: t("tool.timestampShort"), description: t("tool.timestampDescription") },
    uuid: { title: t("tool.uuidTitle"), short: t("tool.uuidShort"), description: t("tool.uuidDescription") },
    url: { title: t("tool.urlTitle"), short: t("tool.urlShort"), description: t("tool.urlDescription") },
    filehash: { title: t("tool.fileHashTitle"), short: t("tool.fileHashShort"), description: t("tool.fileHashDescription") },
  };
  const categoryLabels: Record<Category, string> = {
    all: t("category.all"), number: t("category.number"), encoding: t("category.encoding"),
    security: t("category.security"), data: t("category.data"), developer: t("category.developer"),
  };
  const formatLabels: Record<ByteFormat, string> = {
    text: t("format.text"), hex: t("format.hex"), binary: t("format.binary"),
    base64: t("format.base64"), base64url: t("format.base64url"),
  };
  const baseLabels: Record<string, string> = {
    decimal: t("base.decimal"), binary: t("base.binary"),
    octal: t("base.octal"), hexadecimal: t("base.hexadecimal"),
  };
  const visibleTools = toolIds.filter((id) => {
    const matchesCategory =
      category === "all" ||
      (category === "number" && id === "number") ||
      (category === "encoding" && id === "bytes") ||
      (category === "security" && (id === "hash" || id === "jwt" || id === "filehash")) ||
      (category === "data" && id === "json") ||
      (category === "developer" && (id === "timestamp" || id === "uuid" || id === "url"));
    const searchable = (toolMetadata[id].title + " " + toolMetadata[id].short + " " + toolMetadata[id].description).toLocaleLowerCase();
    return matchesCategory && (!search.trim() || searchable.includes(search.trim().toLocaleLowerCase()));
  });

  const copyValue = async (key: string, value: string) => {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setCopied(key); }
    catch { setCopied("copyFailed"); }
  };

  const createHash = async () => {
    setHashOutput("");
    setHashError(null);
    if (!hashInput) return;
    if (hashInput.length > MAX_HASH_CHARS) { setHashError("hashTooLarge"); return; }
    if (!globalThis.isSecureContext || !globalThis.crypto?.subtle) { setHashError("hashUnavailable"); return; }
    setHashBusy(true);
    try {
      const digest = await globalThis.crypto.subtle.digest(hashAlgorithm, new TextEncoder().encode(hashInput));
      setHashOutput(toHex(new Uint8Array(digest)));
    } catch { setHashError("hashFailed"); }
    finally { setHashBusy(false); }
  };

  const formatJson = (compact = false) => {
    if (jsonInput.length > MAX_JSON_CHARS) { setJsonResult(null); setJsonError("jsonTooLarge"); return; }
    try {
      const parsed: unknown = JSON.parse(jsonInput);
      const formatted = JSON.stringify(parsed, null, compact ? undefined : 2);
      if (formatted === undefined) throw new Error("Unsupported JSON value");
      setJsonResult(formatted);
      setJsonError(null);
    } catch { setJsonResult(null); setJsonError("jsonInvalid"); }
  };

  const jumpToTool = (id: ToolId) => {
    setSelectedTool(id);
    setCatalogOpen(false);
    setSearch("");
    setCategory("all");
  };

  const timestampResult = useMemo(() => {
    const raw = timestampInput.trim();
    if (!raw) return null;
    const numeric = Number(raw);
    const date = Number.isFinite(numeric)
      ? new Date(Math.abs(numeric) < 100_000_000_000 ? numeric * 1000 : numeric)
      : new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    return { iso: date.toISOString(), unixSeconds: Math.floor(date.getTime() / 1000), unixMilliseconds: date.getTime(), utc: date.toUTCString() };
  }, [timestampInput]);

  const urlResult = useMemo(() => {
    try {
      const parsed = new URL(urlInput);
      return { protocol: parsed.protocol, hostname: parsed.hostname, port: parsed.port || "—", origin: parsed.origin, pathname: parsed.pathname, search: parsed.search || "—", hash: parsed.hash || "—", credentials: parsed.username || parsed.password ? "present" : "none" };
    } catch { return null; }
  }, [urlInput]);

  const createFileHash = async () => {
    setFileHashOutput("");
    setFileHashError(null);
    if (!hashFile) return;
    if (hashFile.size > 32 * 1024 * 1024) { setFileHashError("fileTooLarge"); return; }
    if (!globalThis.isSecureContext || !globalThis.crypto?.subtle) { setFileHashError("hashUnavailable"); return; }
    setFileHashBusy(true);
    try {
      const digest = await globalThis.crypto.subtle.digest(hashAlgorithm, await hashFile.arrayBuffer());
      setFileHashOutput(toHex(new Uint8Array(digest)));
    } catch { setFileHashError("hashFailed"); }
    finally { setFileHashBusy(false); }
  };

  const generateUuid = () => {
    if (globalThis.crypto?.randomUUID) setUuidOutput(globalThis.crypto.randomUUID());
    else setUuidOutput("");
  };

  const formatLabel = (format: ByteFormat) => formatLabels[format];


  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}><span />{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p className={styles.description}>{t("description")}</p>
        </header>

        <section className={styles.launcher} aria-label={t("directoryTitle")}>
          <button type="button" className={styles.launcherButton} onClick={() => setCatalogOpen(true)} aria-haspopup="dialog">
            <span className={styles.launcherIcon} aria-hidden="true">⌕</span>
            <span className={styles.launcherText}><strong>{t("openCatalog")}</strong><small>{t("searchPlaceholder")}</small></span>
          </button>
          <p className={styles.launcherHint}>{t("launcherHint")}</p>
        </section>
        {catalogOpen && (
          <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCatalogOpen(false); }}>
            <section className={styles.catalogModal} role="dialog" aria-modal="true" aria-labelledby="catalog-title">
              <div className={styles.modalHeader}>
                <div><p className={styles.index}>00 / TOOL CATALOG</p><h2 id="catalog-title">{t("directoryTitle")}</h2></div>
                <button type="button" className={styles.modalClose} onClick={() => setCatalogOpen(false)} aria-label={t("closeCatalog")}>×</button>
              </div>
              <label className={styles.searchLabel} htmlFor="tool-search">{t("searchLabel")}</label>
              <input id="tool-search" autoFocus className={styles.searchInput} type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchPlaceholder")} />
              <div className={styles.filters} role="group" aria-label={t("categoryLabel")}>
                {(["all", "number", "encoding", "security", "data", "developer"] as const).map((item) => (
                  <button key={item} type="button" className={category === item ? styles.filterActive : styles.filter} aria-pressed={category === item} onClick={() => setCategory(item)}>{categoryLabels[item]}</button>
                ))}
              </div>
              <div className={styles.modalResults}>
                <span className={styles.toolCount}>{t("toolCount", { count: visibleTools.length })}</span>
                <div className={styles.directoryGrid}>
                  {visibleTools.map((id, index) => (
                    <button className={styles.directoryCard} key={id} type="button" onClick={() => jumpToTool(id)}>
                      <span className={styles.directoryNumber}>{String(index + 1).padStart(2, "0")}</span>
                      <span className={styles.directoryCardText}><strong>{toolMetadata[id].title}</strong><small>{toolMetadata[id].short}</small></span>
                      <span className={styles.directoryArrow} aria-hidden="true">↗</span>
                    </button>
                  ))}
                  {visibleTools.length === 0 && <p className={styles.noResults}>{t("noResults")}</p>}
                </div>
              </div>
            </section>
          </div>
        )}

        {selectedTool && (
          <div className={styles.toolNavigation}>
            <button type="button" className={styles.backToCatalog} onClick={() => setCatalogOpen(true)}>← {t("backToCatalog")}</button>
            <span>{toolMetadata[selectedTool].title}</span>
          </div>
        )}

        {selectedTool === "number" && (
          <section className={styles.tool} id="tool-number" aria-labelledby="number-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>01 / NUMBER SYSTEMS</p><h2 id="number-title">{t("tool.numberTitle")}</h2><p>{t("tool.numberDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <div className={styles.formGrid}>
              <div><label className={styles.label} htmlFor="number-base">{t("inputBase")}</label><select id="number-base" className={styles.select} value={numberBase} onChange={(event) => setNumberBase(Number(event.target.value) as Base)}><option value={10}>{t("base.decimal")}</option><option value={2}>{t("base.binary")}</option><option value={8}>{t("base.octal")}</option><option value={16}>{t("base.hexadecimal")}</option></select></div>
              <div><label className={styles.label} htmlFor="number-input">{t("numberInput")}</label><input id="number-input" className={styles.textInput} value={numberInput} onChange={(event) => setNumberInput(event.target.value)} spellCheck={false} autoComplete="off" /></div>
            </div>
            {numberResult.error && <p className={styles.error} role="alert">{t("numberInvalid")}</p>}
            <div className={styles.valueGrid}>
              {([{ base: 10 as Base, key: "decimal" }, { base: 2 as Base, key: "binary" }, { base: 8 as Base, key: "octal" }, { base: 16 as Base, key: "hexadecimal" }]).map((item) => {
                const value = numberResult.value === null ? "" : formatInteger(numberResult.value, item.base);
                return <article className={styles.valueCard} key={item.key}><div className={styles.valueHeading}><span>{baseLabels[item.key]}</span><button type="button" className={styles.copyButton} disabled={!value} onClick={() => void copyValue("base-" + item.key, value)}>{copied === "base-" + item.key ? t("copied") : t("copy")}</button></div><code>{value || "—"}</code></article>;
              })}
            </div>
            <p className={styles.hint}>{t("numberHint")}</p>
          </section>
        )}

        {selectedTool === "bytes" && (
          <section className={styles.tool} id="tool-bytes" aria-labelledby="bytes-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>02 / ENCODING & BYTES</p><h2 id="bytes-title">{t("tool.bytesTitle")}</h2><p>{t("tool.bytesDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <div className={styles.formGrid}>
              <div><label className={styles.label} htmlFor="bytes-from">{t("convertFrom")}</label><select id="bytes-from" className={styles.select} value={bytesFrom} onChange={(event) => setBytesFrom(event.target.value as ByteFormat)}>{(["text", "hex", "binary", "base64", "base64url"] as const).map((format) => <option key={format} value={format}>{formatLabel(format)}</option>)}</select></div>
              <div><label className={styles.label} htmlFor="bytes-to">{t("convertTo")}</label><select id="bytes-to" className={styles.select} value={bytesTo} onChange={(event) => setBytesTo(event.target.value as ByteFormat)}>{(["text", "hex", "binary", "base64", "base64url"] as const).map((format) => <option key={format} value={format}>{formatLabel(format)}</option>)}</select></div>
            </div>
            <label className={styles.label} htmlFor="bytes-input">{t("sourceValue")}</label>
            <textarea id="bytes-input" className={styles.input} value={bytesInput} onChange={(event) => setBytesInput(event.target.value)} rows={4} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
            <div className={styles.outputHeading}><label className={styles.label} htmlFor="bytes-output">{t("convertedValue")}</label><button type="button" className={styles.copyButton} disabled={!bytesResult.value} onClick={() => void copyValue("bytes", bytesResult.value)}>{copied === "bytes" ? t("copied") : t("copy")}</button></div>
            <pre id="bytes-output" className={styles.output}>{bytesResult.error ? t("bytesInvalid") : bytesResult.value || "—"}</pre>
            <p className={styles.hint}>{t("bytesHint")}</p>
          </section>
        )}

        {selectedTool === "hash" && (
          <section className={styles.tool} id="tool-hash" aria-labelledby="hash-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>03 / CRYPTOGRAPHIC HASHES</p><h2 id="hash-title">{t("tool.hashTitle")}</h2><p>{t("tool.hashDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <div className={styles.formGrid}><div><label className={styles.label} htmlFor="hash-algorithm">{t("algorithm")}</label><select id="hash-algorithm" className={styles.select} value={hashAlgorithm} onChange={(event) => setHashAlgorithm(event.target.value as typeof hashAlgorithm)}><option>SHA-256</option><option>SHA-384</option><option>SHA-512</option></select></div><div className={styles.fieldNote}>{t("hashInputLimit")}</div></div>
            <label className={styles.label} htmlFor="hash-input">{t("hashSource")}</label>
            <textarea id="hash-input" className={styles.input} value={hashInput} onChange={(event) => { setHashInput(event.target.value); setHashOutput(""); setHashError(null); }} rows={4} spellCheck={false} />
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => void createHash()} disabled={!hashInput || hashBusy}>{hashBusy ? t("hashing") : t("generateHash")}</button></div>
            {hashError && <p className={styles.error} role="alert">{t(hashError)}</p>}
            {hashOutput && <div className={styles.hashOutput}><code>{hashOutput}</code><button type="button" className={styles.copyButton} onClick={() => void copyValue("hash", hashOutput)}>{copied === "hash" ? t("copied") : t("copy")}</button></div>}
            <p className={styles.hint}>{t("hashHint")}</p>
          </section>
        )}

        {selectedTool === "jwt" && (
          <section className={styles.tool} id="tool-jwt" aria-labelledby="jwt-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>04 / TOKEN INSPECTION</p><h2 id="jwt-title">{t("jwtTitle")}</h2><p>{t("jwtDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <label className={styles.label} htmlFor="jwt-input">{t("inputLabel")}</label>
            <textarea id="jwt-input" className={styles.input} value={token} onChange={(event) => { setToken(event.target.value); setSubmitted(false); }} placeholder={t("inputPlaceholder")} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={4} />
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => setSubmitted(true)} disabled={!token.trim()}>{t("decode")}</button><button className={styles.secondaryButton} type="button" onClick={() => { setToken(""); setSubmitted(false); }}>{t("clear")}</button></div>
            {jwtResult?.error && <p className={styles.error} role="alert">{t(jwtResult.error)}</p>}
            {!jwtResult && <p className={styles.hint}>{t("empty")}</p>}
            {jwtResult?.value && <div className={styles.results} aria-live="polite"><article className={styles.resultPanel}><h3>{t("header")}</h3><pre>{JSON.stringify(jwtResult.value.header, null, 2)}</pre></article><article className={styles.resultPanel}><h3>{t("payload")}</h3><pre>{JSON.stringify(jwtResult.value.payload, null, 2)}</pre></article><article className={styles.resultPanel}><h3>{t("signature")}</h3><pre className={styles.signature}>{jwtResult.value.signature || "—"}</pre></article><div className={styles.claims}>{(["iat", "nbf", "exp"] as const).map((claim) => { const value = jwtResult.value?.payload[claim]; const formatted = formatTimestamp(value, dateLocale); const label = claim === "iat" ? t("issued") : claim === "nbf" ? t("notBefore") : t("expires"); return <div className={styles.claim} key={claim}><span>{label}</span><strong>{formatted ?? "—"}</strong></div>; })}</div></div>}
            <p className={styles.privacy}>{t("privacy")}</p><p className={styles.warning}>{t("warning")}</p>
          </section>
        )}

        {selectedTool === "json" && (
          <section className={styles.tool} id="tool-json" aria-labelledby="json-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>05 / DATA FORMATTING</p><h2 id="json-title">{t("jsonTitle")}</h2><p>{t("jsonDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <label className={styles.label} htmlFor="json-input">{t("jsonInputLabel")}</label>
            <textarea id="json-input" className={styles.input} value={jsonInput} onChange={(event) => { setJsonInput(event.target.value); setJsonResult(null); setJsonError(null); }} placeholder={t("jsonInputPlaceholder")} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={7} />
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => formatJson(false)} disabled={!jsonInput.trim()}>{t("formatJson")}</button><button className={styles.secondaryButton} type="button" onClick={() => formatJson(true)} disabled={!jsonInput.trim()}>{t("minifyJson")}</button><button className={styles.secondaryButton} type="button" onClick={() => { setJsonInput(""); setJsonResult(null); setJsonError(null); }}>{t("clear")}</button></div>
            {jsonError && <p className={styles.error} role="alert">{t(jsonError)}</p>}
            {jsonResult !== null && <article className={styles.resultPanel} aria-live="polite"><div className={styles.outputHeading}><h3>{t("jsonOutput")}</h3><button type="button" className={styles.copyButton} onClick={() => void copyValue("json", jsonResult)}>{copied === "json" ? t("copied") : t("copy")}</button></div><pre>{jsonResult}</pre></article>}
            <p className={styles.privacy}>{t("privacy")}</p>
          </section>
        )}

        {selectedTool === "filehash" && (
          <section className={styles.tool} id="tool-filehash" aria-labelledby="filehash-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>09 / FILE INTEGRITY</p><h2 id="filehash-title">{t("tool.fileHashTitle")}</h2><p>{t("tool.fileHashDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <div className={styles.formGrid}>
              <div><label className={styles.label} htmlFor="file-hash-algorithm">{t("algorithm")}</label><select id="file-hash-algorithm" className={styles.select} value={hashAlgorithm} onChange={(event) => { setHashAlgorithm(event.target.value as typeof hashAlgorithm); setFileHashOutput(""); }}><option>SHA-256</option><option>SHA-384</option><option>SHA-512</option></select></div>
              <div><label className={styles.label} htmlFor="file-hash-input">{t("fileHashInput")}</label><input id="file-hash-input" className={styles.textInput} type="file" onChange={(event) => { setHashFile(event.target.files?.[0] ?? null); setFileHashOutput(""); setFileHashError(null); }} /></div>
            </div>
            {hashFile && <p className={styles.fieldNote}>{hashFile.name} · {t("fileHashSize", { size: (hashFile.size / 1024 / 1024).toFixed(2) })}</p>}
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => void createFileHash()} disabled={!hashFile || fileHashBusy}>{fileHashBusy ? t("hashing") : t("fileHashAction")}</button></div>
            {fileHashError && <p className={styles.error} role="alert">{t(fileHashError)}</p>}
            {fileHashOutput && <div className={styles.hashOutput}><code>{fileHashOutput}</code><button type="button" className={styles.copyButton} onClick={() => void copyValue("filehash",fileHashOutput)}>{copied === "filehash" ? t("copied") : t("copy")}</button></div>}
            <p className={styles.hint}>{t("fileHashHint")}</p>
          </section>
        )}

        {selectedTool === "timestamp" && (
          <section className={styles.tool} id="tool-timestamp" aria-labelledby="timestamp-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>06 / TIME CONVERSION</p><h2 id="timestamp-title">{t("tool.timestampTitle")}</h2><p>{t("tool.timestampDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <label className={styles.label} htmlFor="timestamp-input">{t("timestampInput")}</label>
            <input id="timestamp-input" className={styles.textInput} value={timestampInput} onChange={(event) => setTimestampInput(event.target.value)} placeholder={t("timestampPlaceholder")} spellCheck={false} />
            {timestampResult ? <div className={styles.valueGrid}>
              {([{key:"iso",label:t("timestampIso"),value:timestampResult.iso},{key:"seconds",label:t("timestampSeconds"),value:String(timestampResult.unixSeconds)},{key:"milliseconds",label:t("timestampMilliseconds"),value:String(timestampResult.unixMilliseconds)},{key:"utc",label:t("timestampUtc"),value:timestampResult.utc}]).map((item) => <article className={styles.valueCard} key={item.key}><div className={styles.valueHeading}><span>{item.label}</span><button type="button" className={styles.copyButton} onClick={() => void copyValue("timestamp-"+item.key,item.value)}>{copied === "timestamp-"+item.key ? t("copied") : t("copy")}</button></div><code>{item.value}</code></article>)}
            </div> : <p className={styles.error} role="alert">{t("timestampInvalid")}</p>}
            <p className={styles.hint}>{t("timestampHint")}</p>
          </section>
        )}

        {selectedTool === "uuid" && (
          <section className={styles.tool} id="tool-uuid" aria-labelledby="uuid-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>07 / IDENTIFIERS</p><h2 id="uuid-title">{t("tool.uuidTitle")}</h2><p>{t("tool.uuidDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={generateUuid}>{t("generateUuid")}</button></div>
            {uuidOutput && <div className={styles.hashOutput}><code>{uuidOutput}</code><button type="button" className={styles.copyButton} onClick={() => void copyValue("uuid",uuidOutput)}>{copied === "uuid" ? t("copied") : t("copy")}</button></div>}
            <p className={styles.hint}>{t("uuidHint")}</p>
          </section>
        )}

        {selectedTool === "url" && (
          <section className={styles.tool} id="tool-url" aria-labelledby="url-title">
            <div className={styles.toolHeader}><div><p className={styles.index}>08 / URL INSPECTION</p><h2 id="url-title">{t("tool.urlTitle")}</h2><p>{t("tool.urlDescription")}</p></div><span className={styles.localBadge}>{t("localBadge")}</span></div>
            <label className={styles.label} htmlFor="url-input">{t("urlInput")}</label>
            <input id="url-input" className={styles.textInput} value={urlInput} onChange={(event) => setUrlInput(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
            {urlResult ? <div className={styles.valueGrid}>
              {([{key:"protocol",label:t("urlField.protocol"),value:urlResult.protocol},{key:"hostname",label:t("urlField.hostname"),value:urlResult.hostname},{key:"port",label:t("urlField.port"),value:urlResult.port},{key:"origin",label:t("urlField.origin"),value:urlResult.origin},{key:"pathname",label:t("urlField.pathname"),value:urlResult.pathname},{key:"search",label:t("urlField.search"),value:urlResult.search},{key:"hash",label:t("urlField.hash"),value:urlResult.hash},{key:"credentials",label:t("urlField.credentials"),value:urlResult.credentials}]).map((item) => <article className={styles.valueCard} key={item.key}><div className={styles.valueHeading}><span>{item.label}</span><button type="button" className={styles.copyButton} onClick={() => void copyValue("url-"+item.key,item.value)}>{copied === "url-"+item.key ? t("copied") : t("copy")}</button></div><code>{item.value}</code></article>)}
            </div> : <p className={styles.error} role="alert">{t("urlInvalid")}</p>}
            <p className={styles.hint}>{t("urlHint")}</p>
          </section>
        )}

        {copied === "copyFailed" && <p className={styles.error} role="status">{t("copyFailed")}</p>}
        <p className={styles.footerNote}>{t("footerNote")}</p>
      </div>
    </main>
  );
}
