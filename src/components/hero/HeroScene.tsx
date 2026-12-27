"use client";

import { useEffect, useRef } from "react";
import styles from "./Hero.module.css";

type Point = [number, number, number];

/** Evenly spread points on a unit sphere (Fibonacci lattice). */
function sphere(count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(theta) * r, y, Math.sin(theta) * r];
  });
}

/**
 * 3D wireframe globe and perspective floor on a 2D canvas. Scrolling spins and
 * tilts the globe and pushes the floor towards the viewer.
 */
export default function HeroScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const hero = canvas?.parentElement;
    if (!canvas || !ctx || !hero) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const points = sphere(window.innerWidth < 760 ? 220 : 520);
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let cyan = "";
    let green = "";

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      cyan = css.getPropertyValue("--acc-cyan").trim();
      green = css.getPropertyValue("--acc-green").trim();
    };

    const draw = (time: number) => {
      const t = still ? 0 : time / 1000;
      const scroll = Math.min(window.scrollY / Math.max(height, 1), 1);
      hero.style.setProperty("--scroll", scroll.toFixed(3));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      ctx.clearRect(0, 0, width, height);

      // Perspective floor
      const horizon = height * 0.68;
      ctx.strokeStyle = cyan;
      ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        const z = ((i + t * 0.6 + scroll * 8) % 14) / 14;
        const y = horizon + z * z * (height - horizon);
        ctx.globalAlpha = z * 0.22;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.09;
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo(width / 2 + i * width * 0.02, horizon);
        ctx.lineTo(width / 2 + i * width * 0.16, height);
        ctx.stroke();
      }

      // Globe
      const wide = width > 860;
      const radius = Math.min(width * (wide ? 0.25 : 0.46), height * 0.4) * (1 + scroll * 0.35);
      const cx = width * (wide ? 0.73 : 0.5);
      const cy = height * (wide ? 0.48 : 0.3);
      const yaw = t * 0.16 + scroll * 3 + pointer.x * 0.7;
      const pitch = -0.35 + scroll * 1.1 + pointer.y * 0.45;
      const [sy, cyw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];

      points.forEach(([x, y, z], i) => {
        const x1 = x * cyw - z * sy;
        const z1 = x * sy + z * cyw;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const scale = 2.6 / (2.6 - z2);
        const size = (z2 + 1.4) * 1.1;
        ctx.globalAlpha = (0.12 + (z2 + 1) * 0.32) * (1 - scroll * 0.6);
        ctx.fillStyle = i % 11 === 0 ? green : cyan;
        ctx.fillRect(cx + x1 * radius * scale, cy + y1 * radius * scale, size, size);
      });

      // Two tilted orbits with a satellite each
      [[1.28, 0.34, 0.5], [1.5, -0.22, -0.32]].forEach(([r, tilt, speed], k) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt + pointer.x * 0.1);
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = k ? green : cyan;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * r, radius * r * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
        const a = t * speed + k * 2 + scroll * 4;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = k ? green : cyan;
        ctx.fillRect(Math.cos(a) * radius * r - 3, Math.sin(a) * radius * r * 0.32 - 3, 7, 7);
        ctx.restore();
      });
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !still && !document.hidden) frame = requestAnimationFrame(loop);
      else draw(0);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = event.clientX / window.innerWidth - 0.5;
      pointer.ty = event.clientY / window.innerHeight - 0.5;
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(() => {
      readColors();
      draw(performance.now());
    });

    readColors();
    resize.observe(canvas);
    intersection.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <canvas ref={ref} className={styles.scene} aria-hidden="true" />;
}
