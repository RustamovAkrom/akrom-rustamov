"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import avatarImage from "../../../public/images/avatar.webp";
import MatrixRain from "./MatrixRain";
import styles from "./Hero.module.css";

export default function Hero() {
  const t = useTranslations("Hero");
  const sectionRef = useRef<HTMLElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const orb = orbRef.current;
    if (!section || !orb) return;

    // Pause the CSS animations once the hero is scrolled away.
    const observer = new IntersectionObserver(([entry]) => {
      section.dataset.paused = String(!entry.isIntersecting);
    });
    observer.observe(section);

    const canTilt = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;
    let frameId = 0;
    const onPointerMove = (event: PointerEvent) => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        orb.style.setProperty("--tilt-x", `${(event.clientX / window.innerWidth - 0.5) * 24}px`);
        orb.style.setProperty("--tilt-y", `${(event.clientY / window.innerHeight - 0.5) * 24}px`);
      });
    };
    if (canTilt) section.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
      section.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <section className={styles.hero} id="home" ref={sectionRef}>
      <MatrixRain />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span aria-hidden="true">&lt;</span>{t("role")}<span aria-hidden="true">/&gt;</span></p>
          <h1 className={styles.name}>Akrom <span>Rustamov</span></h1>
          <p className={styles.tag}>{t("tagline")}</p>
          <div className={styles.actions}>
            <a href="#portfolio" className={`btn solid ${styles.primary}`}>{t("projects")}</a>
            <a href="#contact" className={`btn ghost ${styles.secondary}`}>{t("contact")}</a>
            <a href="/CV.pdf" target="_blank" rel="noopener" className={`btn ghost ${styles.secondary}`}>{t("downloadCv")}</a>
          </div>
          <div className={styles.socials}>
            <a href="https://github.com/RustamovAkrom" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://profile.hackthebox.com/profile/019ff68d-b399-7237-a62e-b85bbafe0582" target="_blank" rel="noopener noreferrer">Hack The Box</a>
          </div>
        </div>
        <div className={styles.orbWrap} ref={orbRef}>
          <div className={styles.orb}>
            <div className={styles.energy} />
            <div className={styles.halo} />
            <div className={styles.halo} />
            <div className={styles.halo} />
            <div className={styles.core}>
              <Image src={avatarImage} alt="Akrom Rustamov" sizes="(max-width: 760px) 290px, 390px" priority />
            </div>
          </div>
          <p className={styles.badge}><span />{t("availability")}</p>
        </div>
      </div>
      <div className={styles.scrollHint} aria-hidden="true"><div />{t("scroll")}</div>
    </section>
  );
}
