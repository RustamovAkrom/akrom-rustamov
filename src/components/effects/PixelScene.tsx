"use client";

import { useEffect, useRef } from "react";
import styles from "./PixelScene.module.css";

export type PixelVariant = "circuit" | "rain" | "city" | "stars" | "waves";

/** Size of one "pixel" on screen, in CSS pixels. */
const CELL = 6;
const FRAME_MS = 1000 / 12;

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, tick: number, colors: string[]) => void;

/** Deterministic pseudo-random value in [0, 1) so scenes need no stored state. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const painters: Record<PixelVariant, Painter> = {
  circuit(ctx, w, h, tick, [a, b]) {
    for (let i = 0; i < Math.ceil(h / 9); i++) {
      const y = i * 9 + Math.floor(rand(i) * 6);
      const bend = Math.floor(rand(i + 7) * w);
      const rise = rand(i + 3) > 0.5 ? 4 : -4;
      const yAt = (x: number) => (x < bend ? y : x < bend + 4 ? y + Math.sign(rise) * (x - bend) : y + rise);
      ctx.fillStyle = a;
      ctx.globalAlpha = 0.14;
      for (let x = 0; x < w; x += 2) ctx.fillRect(x, yAt(x), 1, 1);
      const head = Math.floor((tick * (0.6 + rand(i + 1)) + rand(i + 2) * w) % (w + 30));
      ctx.fillStyle = i % 3 === 0 ? b : a;
      for (let t = 0; t < 8; t++) {
        ctx.globalAlpha = 0.85 - t * 0.1;
        ctx.fillRect(head - t, yAt(head - t), 1, 1);
      }
    }
  },
  rain(ctx, w, h, tick, [a, b]) {
    for (let x = 0; x < w; x += 3) {
      const head = Math.floor((tick * (0.3 + rand(x) * 0.7) + rand(x + 5) * h * 2) % (h * 2));
      for (let t = 0; t < 7; t++) {
        ctx.globalAlpha = (1 - t / 7) * 0.6;
        ctx.fillStyle = t === 0 ? b : a;
        ctx.fillRect(x, head - t * 2, 1, 1);
      }
    }
  },
  city(ctx, w, h, tick, [a, b]) {
    for (const [layer, speed, alpha, maxH] of [[0, 0.08, 0.16, 0.34], [1, 0.22, 0.3, 0.22]] as const) {
      const width = 11 + layer * 3;
      const offset = tick * speed;
      for (let i = Math.floor(offset / width); i * width - offset < w; i++) {
        const x = Math.floor(i * width - offset);
        const height = Math.floor(8 + rand(i + layer * 50) * h * maxH);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = a;
        ctx.fillRect(x, h - height, width - 2, 1);
        ctx.fillRect(x, h - height, 1, height);
        ctx.fillRect(x + width - 3, h - height, 1, height);
        ctx.fillStyle = b;
        for (let wy = h - height + 3; wy < h - 1; wy += 3) {
          for (let wx = 2; wx < width - 4; wx += 3) {
            if (rand(i * 31 + wx * 7 + wy + Math.floor(tick / 40 + rand(wx + wy) * 3)) > 0.72) {
              ctx.globalAlpha = alpha * 2.2;
              ctx.fillRect(x + wx, wy, 1, 1);
            }
          }
        }
      }
    }
    const car = Math.floor((tick * 1.4) % (w + 60)) - 30;
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = b;
    ctx.fillRect(car, Math.floor(h * 0.14), 3, 1);
  },
  stars(ctx, w, h, tick, [a, b]) {
    const count = Math.floor((w * h) / 220);
    for (let i = 0; i < count; i++) {
      const x = Math.floor((rand(i) * w + tick * (0.03 + rand(i + 9) * 0.1)) % w);
      const y = Math.floor(rand(i + 1) * h);
      ctx.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(tick / 14 + i));
      ctx.fillStyle = i % 9 === 0 ? b : a;
      ctx.fillRect(x, y, 1, 1);
      if (i % 23 === 0) {
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    const t = tick % 90;
    if (t < 20) {
      const sx = rand(Math.floor(tick / 90)) * w;
      for (let k = 0; k < 10; k++) {
        ctx.globalAlpha = 0.8 - k * 0.08;
        ctx.fillRect(Math.floor(sx + (t - k) * 3), Math.floor(8 + (t - k)), 2, 1);
      }
    }
  },
  waves(ctx, w, h, tick, [a, b]) {
    for (let layer = 0; layer < 4; layer++) {
      const base = h - 6 - layer * 7;
      ctx.fillStyle = layer % 2 ? b : a;
      ctx.globalAlpha = 0.5 - layer * 0.1;
      for (let x = 0; x < w; x += 2) {
        const y = base + Math.sin(x / (9 + layer * 3) + tick / (7 + layer * 2)) * (3 + layer);
        ctx.fillRect(x, Math.round(y), 1, 1);
      }
    }
    for (let i = 0; i < 24; i++) {
      const y = h - ((tick * (0.2 + rand(i) * 0.4) + rand(i + 4) * h) % h);
      ctx.globalAlpha = (y / h) * 0.6;
      ctx.fillStyle = a;
      ctx.fillRect(Math.floor(rand(i + 2) * w + Math.sin(tick / 12 + i) * 2), Math.floor(y), 1, 1);
    }
  },
};

/**
 * Decorative low-resolution animation behind a section. Draws at 12 fps and only
 * while on screen; reduced-motion users get a single still frame.
 */
export default function PixelScene({ variant }: { variant: PixelVariant }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    let tick = 40;
    let visible = false;
    let colors = ["#4aebde", "#b8ff4d"];

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      colors = [css.getPropertyValue("--acc-cyan").trim(), css.getPropertyValue("--acc-green").trim()];
    };

    const paint = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      painters[variant](ctx, canvas.width, canvas.height, tick, colors);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      tick += 1;
      paint();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !still && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      canvas.width = Math.ceil(canvas.clientWidth / CELL);
      canvas.height = Math.ceil(canvas.clientHeight / CELL);
      paint();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(() => {
      readColors();
      paint();
    });

    readColors();
    resize.observe(canvas);
    intersection.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [variant]);

  return <canvas ref={ref} className={styles.scene} aria-hidden="true" />;
}
