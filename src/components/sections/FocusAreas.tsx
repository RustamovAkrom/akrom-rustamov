"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import styles from "./FocusAreas.module.css";

const areas = [
  { key: "build", number: "01", href: "/#portfolio", action: "projects" },
  { key: "secure", number: "02", href: "/lab", action: "lab" },
  { key: "research", number: "03", href: "/blog", action: "research" },
] as const;

export default function FocusAreas({ className = "" }: { className?: string }) {
  const t = useTranslations("FocusAreas");

  return (
    <section className={`section ${styles.section} ${className}`.trim()} aria-labelledby="focus-areas-title">
      <div className="container">
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h2 id="focus-areas-title">{t("title")}</h2>
          <p className={styles.intro}>{t("description")}</p>
        </header>
        <div className={styles.grid}>
          {areas.map((area) => (
            <article className={styles.card} key={area.key}>
              <div className={styles.cardTop}>
                <span className={styles.number}>{area.number}</span>
                <span className={styles.marker} aria-hidden="true">↗</span>
              </div>
              <h3>{t(`${area.key}.title`)}</h3>
              <p>{t(`${area.key}.description`)}</p>
              <Link className={styles.link} href={area.href}>{t(`${area.key}.action`)} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
