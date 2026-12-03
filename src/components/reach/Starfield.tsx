"use client";

/** About two hundred faint stars, twinkling very slowly. Canvas, capped at 30 fps (docs/04 section 14). */

import { useEffect, useRef } from "react";
import { seeded } from "@/lib/rng";

const COUNT = 210;
const FRAME_MS = 1000 / 30;

export function Starfield({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = seeded(1729);
    const stars = Array.from({ length: COUNT }, () => {
      const big = rand() < 0.06;
      return {
        x: rand(),
        y: rand(),
        r: big ? 0.9 + rand() * 0.7 : 0.25 + rand() * 0.6,
        a: 0.18 + rand() * (big ? 0.6 : 0.45),
        speed: 0.08 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
        cool: rand() < 0.3,
      };
    });

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < FRAME_MS) return;
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const tw = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = s.cool ? "#c9d6f2" : "#efe6d2";
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full ${className}`} />;
}
