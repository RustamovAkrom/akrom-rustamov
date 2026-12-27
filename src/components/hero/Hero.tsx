import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import avatarImage from "../../../public/images/avatar.webp";
import HeroScene from "./HeroScene";
import styles from "./Hero.module.css";

const chips = ["Python", "FastAPI", "Django", "PostgreSQL", "Redis", "Docker"];
const ticker = [...chips, "Celery", "RabbitMQ", "NGINX", "Linux", "Go", "Burp Suite", "Wireshark", "Next.js"];

export default function Hero() {
  const t = useTranslations("Hero");

  return (
    <section className={styles.hero} id="home">
      <HeroScene />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.badge}><span />{t("availability")}</p>
          <p className={styles.role}>{t("role")}</p>
          <h1 className={styles.name}>Akrom<br /><span>Rustamov</span></h1>
          <p className={styles.tag}>{t("tagline").replace("\n", " ")}</p>
          <div className={styles.actions}>
            <a href="#portfolio" className={styles.primary}>{t("projects")} →</a>
            <Link href="/lab" className={styles.secondary}>{t("lab")}</Link>
            <a href="/CV.pdf" target="_blank" rel="noopener" className={styles.secondary}>{t("downloadCv")}</a>
          </div>
          <div className={styles.socials}>
            <a href="https://github.com/RustamovAkrom" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="https://profile.hackthebox.com/profile/019ff68d-b399-7237-a62e-b85bbafe0582" target="_blank" rel="noopener noreferrer">Hack The Box ↗</a>
          </div>
        </div>
        <div className={styles.stage}>
          <div className={styles.portrait}>
            <Image src={avatarImage} alt="Akrom Rustamov" sizes="(max-width: 860px) 60vw, 340px" priority />
          </div>
          <ul className={styles.orbit} aria-hidden="true">
            {chips.map((chip, index) => (
              <li key={chip} style={{ "--i": index } as React.CSSProperties}><span>{chip}</span></li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.ticker} aria-hidden="true">
        <div>{[...ticker, ...ticker].map((item, index) => <span key={index}>{item}</span>)}</div>
      </div>
    </section>
  );
}
