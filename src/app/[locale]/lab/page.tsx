"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import styles from "./page.module.css";

const MAX_JWT_CHARS = 64_000;
const MAX_JSON_CHARS = 256_000;

type DecodedToken = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
};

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
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    throw new Error("invalid");
  }

  const header: unknown = JSON.parse(decodeBase64Url(parts[0]));
  const payload: unknown = JSON.parse(decodeBase64Url(parts[1]));
  if (!header || typeof header !== "object" || Array.isArray(header)) {
    throw new Error("invalid");
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("invalid");
  }

  return {
    header: header as Record<string, unknown>,
    payload: payload as Record<string, unknown>,
    signature: parts[2],
  };
}

function formatTimestamp(value: unknown, locale: string): string | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value * 1000));
}

export default function LabPage() {
  const t = useTranslations("Lab");
  const locale = useLocale();
  const dateLocale = locale === "ru" ? "ru-RU" : locale === "uz" ? "uz-UZ" : "en-US";
  const [token, setToken] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonResult, setJsonResult] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<"jsonInvalid" | "jsonTooLarge" | null>(null);

  const result = useMemo(() => {
    if (!submitted || !token.trim()) return null;
    try {
      return { value: decodeJwt(token), error: null };
    } catch (error) {
      return {
        value: null,
        error: error instanceof Error && error.message === "too_large" ? "tooLarge" : "invalid",
      };
    }
  }, [submitted, token]);

  const formatJson = () => {
    if (jsonInput.length > MAX_JSON_CHARS) {
      setJsonResult(null);
      setJsonError("jsonTooLarge");
      return;
    }

    try {
      const parsed: unknown = JSON.parse(jsonInput);
      const formatted = JSON.stringify(parsed, null, 2);
      if (formatted === undefined) throw new Error("Unsupported JSON value");
      setJsonResult(formatted);
      setJsonError(null);
    } catch {
      setJsonResult(null);
      setJsonError("jsonInvalid");
    }
  };

  const clear = () => {
    setToken("");
    setSubmitted(false);
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}><span />{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p className={styles.description}>{t("description")}</p>
        </header>

        <section className={styles.tool} aria-labelledby="jwt-title">
          <div className={styles.toolHeader}>
            <div>
              <p className={styles.index}>01 / SECURITY UTILITY</p>
              <h2 id="jwt-title">{t("jwtTitle")}</h2>
              <p>{t("jwtDescription")}</p>
            </div>
            <span className={styles.localBadge}>{t("localBadge")}</span>
          </div>

          <label className={styles.label} htmlFor="jwt-input">{t("inputLabel")}</label>
          <textarea
            id="jwt-input"
            className={styles.input}
            value={token}
            onChange={(event) => {
              setToken(event.target.value);
              setSubmitted(false);
            }}
            placeholder={t("inputPlaceholder")}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={4}
          />
          <div className={styles.actions}>
            <button className={styles.primaryButton} type="button" onClick={() => setSubmitted(true)} disabled={!token.trim()}>
              {t("decode")}
            </button>
            <button className={styles.secondaryButton} type="button" onClick={clear}>{t("clear")}</button>
          </div>

          {result?.error && <p className={styles.error} role="alert">{t(result.error)}</p>}
          {!result && <p className={styles.hint}>{t("empty")}</p>}

          {result?.value && (
            <div className={styles.results} aria-live="polite">
              <article className={styles.resultPanel}>
                <h3>{t("header")}</h3>
                <pre>{JSON.stringify(result.value.header, null, 2)}</pre>
              </article>
              <article className={styles.resultPanel}>
                <h3>{t("payload")}</h3>
                <pre>{JSON.stringify(result.value.payload, null, 2)}</pre>
              </article>
              <article className={styles.resultPanel}>
                <h3>{t("signature")}</h3>
                <pre className={styles.signature}>{result.value.signature || "—"}</pre>
              </article>
              <div className={styles.claims}>
                {(["iat", "nbf", "exp"] as const).map((claim) => {
                  const value = result.value?.payload[claim];
                  const formatted = formatTimestamp(value, dateLocale);
                  const label = claim === "iat" ? t("issued") : claim === "nbf" ? t("notBefore") : t("expires");
                  return (
                    <div className={styles.claim} key={claim}>
                      <span>{label}</span>
                      <strong>{formatted ?? "—"}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <p className={styles.privacy}>{t("privacy")}</p>
          <p className={styles.warning}>{t("warning")}</p>
        </section>

        <section className={styles.tool} aria-labelledby="json-title">
          <div className={styles.toolHeader}>
            <div>
              <p className={styles.index}>02 / DEVELOPER UTILITY</p>
              <h2 id="json-title">{t("jsonTitle")}</h2>
              <p>{t("jsonDescription")}</p>
            </div>
            <span className={styles.localBadge}>{t("localBadge")}</span>
          </div>
          <label className={styles.label} htmlFor="json-input">{t("jsonInputLabel")}</label>
          <textarea
            id="json-input"
            className={styles.input}
            value={jsonInput}
            onChange={(event) => {
              setJsonInput(event.target.value);
              setJsonResult(null);
              setJsonError(null);
            }}
            placeholder={t("jsonInputPlaceholder")}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={7}
          />
          <div className={styles.actions}>
            <button className={styles.primaryButton} type="button" onClick={formatJson} disabled={!jsonInput.trim()}>
              {t("formatJson")}
            </button>
          </div>
          {jsonError && <p className={styles.error} role="alert">{t(jsonError)}</p>}
          {jsonResult !== null && (
            <article className={styles.resultPanel} aria-live="polite">
              <h3>{t("jsonOutput")}</h3>
              <pre>{jsonResult}</pre>
            </article>
          )}
          <p className={styles.privacy}>{t("privacy")}</p>
        </section>

        <section className={styles.toolbox}>
          <div>
            <h2>{t("toolboxTitle")}</h2>
            <p>{t("toolboxDescription")}</p>
          </div>
          <span className={styles.comingSoon}>{t("comingSoon")}</span>
        </section>
      </div>
    </main>
  );
}
