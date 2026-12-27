"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { projectsData } from "@/lib/data";
import { localizeClientData } from "@/lib/localize-client";
import type { LocalizedData, Project } from "@/types";
import styles from "./Portfolio.module.css";

type LocalProject = LocalizedData<Project>;

export default function Portfolio({ className = "" }: { className?: string }) {
  const t = useTranslations();
  const locale = useLocale() as AppLocale;
  const projects = localizeClientData(projectsData, locale) as LocalProject[];
  const dialog = useRef<HTMLDialogElement>(null);
  const [gallery, setGallery] = useState<{ project: LocalProject; index: number } | null>(null);

  const open = (project: LocalProject) => {
    setGallery({ project, index: 0 });
    dialog.current?.showModal();
  };
  const step = (delta: number) =>
    setGallery((current) =>
      current && { ...current, index: (current.index + delta + current.project.images.length) % current.project.images.length });

  return (
    <section className={`section portfolio ${className}`.trim()} id="portfolio">
      <div className="container">
        <div className="s-head reveal">
          <span className="s-label mono">{t("Sections.portfolioLabel")}</span>
          <h2 className="s-title">{t("Sections.portfolio")}</h2>
        </div>

        <div className={styles.grid}>
          {projects.map((project, index) => (
            <article
              key={project.id}
              className={`${styles.card} ${index === 0 ? styles.featured : ""} reveal`}
              style={{ "--hue": project.hue } as React.CSSProperties}
            >
              {project.images.length > 0 ? (
                <button type="button" className={styles.media} onClick={() => open(project)} aria-label={`${project.title}: ${t("Projects.screenshots")}`}>
                  <Image src={project.images[0]} alt={`${project.title} — ${project.subtitle}`} fill sizes={index === 0 ? "(max-width: 900px) 100vw, 1200px" : "(max-width: 900px) 100vw, 600px"} />
                  {project.images.length > 1 && <span className={styles.count}>+{project.images.length - 1}</span>}
                </button>
              ) : (
                <div className={`${styles.media} ${styles.cover}`} aria-hidden="true">
                  {project.pills.slice(0, 4).map((pill) => <span key={pill}>{pill}</span>)}
                </div>
              )}
              <div className={styles.body}>
                <p className={styles.sub}>
                  {project.subtitle}
                  {project.stars ? <span className={styles.stars}>★ {project.stars}</span> : null}
                  {!project.isPublic && <span className={styles.stars}>{t("Common.private")}</span>}
                </p>
                <h3>{project.title}</h3>
                <p className={styles.desc}>{project.description}</p>
                <ul className={styles.pills}>{project.pills.map((pill) => <li key={pill}>{pill}</li>)}</ul>
                <div className={styles.links}>
                  {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer">{t("Common.viewGithub")}</a>}
                  {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">{t(project.id === 2 ? "Projects.download" : "Projects.live")} ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        onClose={() => setGallery(null)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {gallery && (
          <figure>
            <Image src={gallery.project.images[gallery.index]} alt={gallery.project.title} width={1280} height={800} sizes="92vw" />
            <figcaption>
              <strong>{gallery.project.title}</strong>
              {gallery.project.images.length > 1 && (
                <span>
                  <button type="button" onClick={() => step(-1)} aria-label={t("Projects.previous")}>←</button>
                  {gallery.index + 1} / {gallery.project.images.length}
                  <button type="button" onClick={() => step(1)} aria-label={t("Projects.next")}>→</button>
                </span>
              )}
              <button type="button" onClick={() => dialog.current?.close()} aria-label={t("Projects.close")}>×</button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
}
