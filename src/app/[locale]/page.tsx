import { setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Portfolio from "@/components/sections/Portfolio";
import Services from "@/components/sections/Services";
import EngineeringWorkflow from "@/components/sections/EngineeringWorkflow";
import FocusAreas from "@/components/sections/FocusAreas";
import BlogPreview from "@/components/sections/BlogPreview";
import Certificates from "@/components/sections/Certificates";
import FunFacts from "@/components/sections/FunFacts";
import Contact from "@/components/sections/Contact";
import AppInit from "@/components/AppInit";
import styles from "./page.module.css";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as AppLocale);

  // Every second section carries its own pixel-art scene.
  return (
    <>
      <AppInit />
      <main className={styles.home}>
        <Hero />
        <FocusAreas />
        <EngineeringWorkflow />
        <About />
        <Skills />
        <Portfolio />
        <Services />
        <BlogPreview />
        <Certificates />
        <FunFacts />
        <Contact />
      </main>
    </>
  );
}
