"use client";

import { useEffect, useRef } from "react";
import styles from "./MatrixRain.module.css";

interface RainColumn {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
  font: string;
  color: number;
  glyphs: string[];
}

const GLYPH_SETS = ["01", "0123456789", "0123456789ABCDEF"];
const FRAME_INTERVAL = 1000 / 24;
const MAX_PIXEL_RATIO = 1.5;

function randomGlyph(set: number): string {
  const glyphs = GLYPH_SETS[set];
  return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
}

function initializeMatrixRain(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): () => void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const columns: RainColumn[] = [];
  let width = 0;
  let height = 0;
  let colors: string[] = [];
  let headColor = "";
  let fade = 0.2;
  let frameId = 0;
  let lastFrame = 0;
  let visible = true;

  // Theme values are read once per rebuild, never inside the animation loop.
  function rebuild() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.textAlign = "center";
    context.textBaseline = "top";

    const isLight = document.documentElement.dataset.theme === "light";
    const root = getComputedStyle(document.documentElement);
    const token = (name: string) => root.getPropertyValue(name).trim() || "#b6ff78";
    colors = isLight ? ["#020403", "#080c09", "#101411"] : [token("--acc-green"), token("--acc-cyan"), token("--acc-amber")];
    headColor = isLight ? "#000000" : "#edffe9";
    fade = isLight ? 0.3 : 0.2;

    const family = getComputedStyle(canvas).fontFamily;
    const base = width < 640 ? 11 : 13;
    const layers = width < 640 ? [1] : [0, 1];
    columns.length = 0;
    for (const depth of layers) {
      const size = base * (0.72 + depth * 0.48);
      const count = Math.ceil((width / size) * (0.6 + depth * 0.14));
      for (let index = 0; index < count; index += 1) {
        const color = Math.floor(Math.random() * GLYPH_SETS.length);
        columns.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: (36 + Math.random() * 86) * (0.62 + depth * 0.68),
          size,
          alpha: 0.38 + depth * 0.62,
          font: `${isLight ? "700 " : ""}${size}px ${family}`,
          color,
          glyphs: Array.from({ length: 7 + Math.floor(Math.random() * 10) }, () => randomGlyph(color)),
        });
      }
    }
    render(0);
  }

  function render(elapsed: number) {
    // Fade the previous frame towards transparent so the page background stays visible.
    context.globalCompositeOperation = "destination-out";
    context.globalAlpha = elapsed === 0 ? 1 : fade;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "source-over";

    for (const column of columns) {
      const before = Math.floor(column.y / column.size);
      column.y += column.speed * elapsed;
      if (column.y - column.glyphs.length * column.size > height) {
        column.y = -Math.random() * height * 0.45;
      } else if (Math.floor(column.y / column.size) !== before) {
        column.glyphs.pop();
        column.glyphs.unshift(randomGlyph(column.color));
      }

      context.font = column.font;
      for (let index = column.glyphs.length - 1; index >= 0; index -= 1) {
        const y = column.y - index * column.size;
        if (y < -column.size || y > height) continue;
        context.globalAlpha = (index === 0 ? 0.95 : Math.max(0.04, 0.44 - index * 0.035)) * column.alpha;
        context.fillStyle = index === 0 ? headColor : colors[column.color];
        context.fillText(column.glyphs[index], column.x, y);
      }
    }
    context.globalAlpha = 1;
  }

  function draw(time: number) {
    frameId = window.requestAnimationFrame(draw);
    if (time - lastFrame < FRAME_INTERVAL) return;
    const elapsed = Math.min((time - lastFrame) / 1000, 0.05);
    lastFrame = time;
    render(elapsed);
  }

  // Runs only while the hero is on screen, the tab is visible and motion is allowed.
  function sync() {
    const shouldRun = visible && !document.hidden && !reducedMotion.matches;
    if (shouldRun && !frameId) {
      lastFrame = performance.now();
      frameId = window.requestAnimationFrame(draw);
    } else if (!shouldRun && frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  const sizeObserver = new ResizeObserver(() => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) rebuild();
  });
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const themeObserver = new MutationObserver(rebuild);

  rebuild();
  sizeObserver.observe(canvas);
  viewObserver.observe(canvas);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", sync);
  reducedMotion.addEventListener("change", sync);
  sync();

  return () => {
    window.cancelAnimationFrame(frameId);
    sizeObserver.disconnect();
    viewObserver.disconnect();
    themeObserver.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reducedMotion.removeEventListener("change", sync);
  };
}

export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      console.error("Matrix rain could not initialize its canvas.");
      return;
    }
    return initializeMatrixRain(canvas, context);
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
