"use client";

import { useTranslations } from "next-intl";
import styles from "./EngineeringWorkflow.module.css";
import PixelScene from '@/components/effects/PixelScene';

const steps = [
  { key: "understand", number: "01", code: "DISCOVERY" },
  { key: "design", number: "02", code: "ARCHITECTURE" },
  { key: "validate", number: "03", code: "VERIFICATION" },
  { key: "deliver", number: "04", code: "DELIVERY" },
] as const;

export default function EngineeringWorkflow({ className = "" }: { className?: string }) {
  const t = useTranslations("EngineeringWorkflow");

  return (
    <section className={`section ${styles.section} ${className}`.trim()} aria-labelledby="engineering-workflow-title">
      <PixelScene variant="circuit" />
      <div className="container">
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h2 id="engineering-workflow-title">{t("title")}</h2>
          <p className={styles.intro}>{t("description")}</p>
        </header>

        <ol className={styles.steps}>
          {steps.map((step) => (
            <li className={styles.step} key={step.key}>
              <div className={styles.stepMeta}>
                <span className={styles.number}>{step.number}</span>
                <span className={styles.code}>{step.code}</span>
              </div>
              <h3>{t(`${step.key}.title`)}</h3>
              <p>{t(`${step.key}.description`)}</p>
            </li>
          ))}
        </ol>
        <p className={styles.note}>
          <span aria-hidden="true" />
          {t("note")}
        </p>
      </div>
    </section>
  );
}
