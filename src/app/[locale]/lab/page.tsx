"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { categories, tools } from "@/lib/lab";
import { ToolError, type Category, type Output, type Text, type Tool, type Values } from "@/lib/lab/types";
import styles from "./page.module.css";

const LANG = { uz: 0, ru: 1, en: 2 } as const;
const pick = (value: Text, locale: string) => value[LANG[locale as keyof typeof LANG] ?? 2];

const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

function Workbench({ tool }: { tool: Tool }) {
  const locale = useLocale();
  const t = useTranslations("Lab");
  const [values, setValues] = useState<Values>(() => Object.fromEntries(tool.fields.map((f) => [f.id, f.value ?? ""])));
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState<Output>({});
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const latest = useRef(0);

  const run = useCallback(async () => {
    const id = ++latest.current;
    try {
      const result = await tool.run(values, file);
      if (id !== latest.current) return;
      setOutput(result);
      setError("");
    } catch (problem) {
      if (id !== latest.current) return;
      setOutput({});
      setError(problem instanceof ToolError ? pick(problem.text, locale) : t("failed"));
    }
  }, [tool, values, file, locale, t]);

  useEffect(() => {
    if (tool.action) return;
    const timer = window.setTimeout(run, 120);
    return () => window.clearTimeout(timer);
  }, [tool, run]);

  // Release the memory of a generated file when it is replaced.
  const downloadUrl = output.download?.url;
  useEffect(() => () => { if (downloadUrl) URL.revokeObjectURL(downloadUrl); }, [downloadUrl]);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1400);
    } catch {
      setError(t("copyFailed"));
    }
  };

  const copyButton = (key: string, value: string) => (
    <button type="button" className={styles.copy} onClick={() => void copy(key, value)}>{copied === key ? t("copied") : t("copy")}</button>
  );

  return (
    <section className={styles.tool} aria-labelledby="tool-title">
      <h2 id="tool-title">{pick(tool.name, locale)}</h2>
      <p className={styles.toolDescription}>{pick(tool.description, locale)}</p>

      <div className={styles.fields}>
        {tool.fields.map((field) => {
          const props = {
            id: `field-${field.id}`,
            value: values[field.id] ?? "",
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
              setValues((current) => ({ ...current, [field.id]: event.target.value }));
            },
          };
          return (
            <label key={field.id} className={field.type === "area" ? styles.wide : undefined} htmlFor={props.id}>
              <span>{pick(field.label, locale)}</span>
              {field.type === "area" ? <textarea {...props} rows={6} spellCheck={false} />
                : field.type === "select" ? <select {...props}>{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
                : field.type === "file" ? <input id={props.id} type="file" accept={field.accept} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
                : <input {...props} type={field.type} spellCheck={false} autoComplete="off" />}
            </label>
          );
        })}
      </div>

      {tool.action && <button type="button" className={styles.run} onClick={() => void run()}>{pick(tool.action, locale)}</button>}

      <div aria-live="polite">
        {error && <p className={styles.error}>{error}</p>}
        {output.color && !error && <div className={styles.swatch} style={{ background: output.color }} />}
        {output.text ? (
          <div className={styles.result}>{copyButton("text", output.text)}<pre>{output.text}</pre></div>
        ) : null}
        {output.rows && (
          <dl className={styles.rows}>
            {output.rows.map(([label, value], index) => (
              <div key={`${label}-${index}`}>
                <dt>{label}</dt>
                <dd><pre>{value}</pre></dd>
                {copyButton(`row-${index}`, value)}
              </div>
            ))}
          </dl>
        )}
        {output.download && <a className={styles.run} href={output.download.url} download={output.download.name}>{t("downloadResult")} ↓</a>}
      </div>
      <p className={styles.privacy}>{t("privacy")}</p>
    </section>
  );
}

export default function LabPage() {
  const t = useTranslations("Lab");
  const locale = useLocale();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  // The open tool lives in the URL hash, so every tool can be bookmarked and shared.
  const activeId = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const active = tools.find((tool) => tool.id === activeId);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeId) panel.current?.scrollIntoView({ block: "start" });
  }, [activeId]);

  const query = search.trim().toLowerCase();
  const visible = tools.filter((tool) =>
    (category === "all" || tool.category === category) &&
    `${tool.id} ${tool.name.join(" ")} ${tool.description.join(" ")}`.toLowerCase().includes(query));

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p>{t("description")}</p>
        </header>

        <div ref={panel} className={styles.panel}>
          {active && <Workbench key={active.id} tool={active} />}
        </div>

        <div className={styles.toolbar}>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchLabel")} />
          <div role="group" aria-label={t("categoryLabel")}>
            {(["all", ...categories] as const).map((item) => (
              <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{t(`category.${item}`)}</button>
            ))}
          </div>
          <span>{t("toolCount", { count: visible.length })}</span>
        </div>

        <div className={styles.grid}>
          {visible.map((tool) => (
            <a key={tool.id} href={`#${tool.id}`} className={styles.card} aria-current={tool.id === activeId || undefined}>
              <small>{t(`category.${tool.category}`)}</small>
              <strong>{pick(tool.name, locale)}</strong>
              <span>{pick(tool.description, locale)}</span>
            </a>
          ))}
        </div>
        {visible.length === 0 && <p className={styles.empty}>{t("noResults")}</p>}
      </div>
    </main>
  );
}
