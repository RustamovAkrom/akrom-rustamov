"use client";

import { useEffect } from "react";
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

export default function HomePage() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("section-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
    );
    document.querySelectorAll(".section-anim").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <AppInit />
      <main className={`${styles.home} flex flex-col justify-center items-center`}>
        <Hero />
        <FocusAreas className="section-anim" />
        <EngineeringWorkflow className="section-anim" />
        <About className="section-anim" />
        <Skills className="section-anim" />
        <Portfolio className="section-anim" />
        <Services className="section-anim" />
        <BlogPreview className="section-anim" />
        <Certificates className="section-anim" />
        <FunFacts className="section-anim" />
        <Contact className="section-anim" />
      </main>
    </>
  );
}
