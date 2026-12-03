"use client";

/**
 * The first crossing into the Undervaults (docs/04 section 4): the gate opens, the view drops
 * into a vaster, darker space, the lantern shrinks against the scale, the sound falls almost to
 * silence. About four seconds, then the Folio. Played once per visitor.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { lanternState } from "@/lib/lantern";

export function GateCrossing({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    audio.play("gate", { force: true });
    audio.dip(3.5);
    const el = root.current!;
    if (reduce) {
      const t = window.setTimeout(onDone, 1800);
      return () => window.clearTimeout(t);
    }
    const q = gsap.utils.selector(el);
    const tl = gsap.timeline({ onComplete: onDone });
    tl.set(q(".gate-line"), { opacity: 0, y: 6, filter: "blur(6px)" })
      .to(q(".gate-left"), { xPercent: -100, duration: 1.6, ease: "power2.inOut" }, 0.3)
      .to(q(".gate-right"), { xPercent: 100, duration: 1.6, ease: "power2.inOut" }, 0.3)
      .fromTo(q(".gate-hall"), { scale: 1.6, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 2.6, ease: "power2.out" }, 0.6)
      .to(lanternState, { swell: 0.55, duration: 2, ease: "power2.inOut" }, 0.8)
      .to(q(".gate-line"), { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, ease: "power2.out" }, 1.4)
      .to(el, { opacity: 0, duration: 0.9, ease: "power1.in" }, 3.7)
      .to(lanternState, { swell: 1, duration: 1.2, ease: "power2.out" }, 3.8);
    return () => {
      tl.kill();
      lanternState.swell = 1;
    };
  }, [onDone]);

  return (
    <div ref={root} className="fixed inset-0 z-[72] overflow-hidden bg-[#05080b]" role="status" aria-live="polite">
      {/* the vast hall beyond: pillars receding into the dark, a few eyes that do not blink */}
      <svg className="gate-hall absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id="pillar" x1="0" x2="1">
            <stop offset="0" stopColor="#0b1216" />
            <stop offset="0.5" stopColor="#1d2c31" />
            <stop offset="1" stopColor="#0b1216" />
          </linearGradient>
          <radialGradient id="hall-fog" cx="50%" cy="70%" r="60%">
            <stop offset="0" stopColor="#3c5a5e" stopOpacity="0.35" />
            <stop offset="1" stopColor="#05080b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#hall-fog)" />
        {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((i) => {
          const near = Math.abs(i);
          const w = 160 / near;
          const x = 800 + i * (150 + near * 40) - w / 2;
          return (
            <g key={i} opacity={0.35 + 0.65 / near}>
              <rect x={x} y={-20} width={w} height={1040} fill="url(#pillar)" />
              <rect x={x} y={-20} width={w} height={1040} fill="url(#hatch)" className="text-[#05080b]" opacity="0.6" />
            </g>
          );
        })}
        {[
          [520, 210],
          [1130, 160],
          [1300, 330],
        ].map(([x, y], i) => (
          <g key={i} className="gate-eye" style={{ animationDelay: `${1.2 + i * 0.6}s` }}>
            <circle cx={x} cy={y} r="2.2" fill="#c9d6f2" />
            <circle cx={x + 11} cy={y} r="2.2" fill="#c9d6f2" />
          </g>
        ))}
        <path d="M0 1000 L560 640 L1040 640 L1600 1000 Z" fill="#0b1216" />
      </svg>

      {/* the two leaves of the gate */}
      <div className="gate-left absolute inset-y-0 left-0 w-1/2 bg-[#121c21] shadow-[inset_-30px_0_60px_rgba(0,0,0,0.8)]">
        <div className="stone-texture absolute inset-0 opacity-70" />
        <div className="absolute inset-y-0 right-6 w-1.5 bg-[#2b2b2e]" />
      </div>
      <div className="gate-right absolute inset-y-0 right-0 w-1/2 bg-[#121c21] shadow-[inset_30px_0_60px_rgba(0,0,0,0.8)]">
        <div className="stone-texture absolute inset-0 opacity-70" />
        <div className="absolute inset-y-0 left-6 w-1.5 bg-[#2b2b2e]" />
      </div>

      <p className="gate-line absolute inset-x-0 bottom-[22vh] text-center text-[clamp(1.2rem,3vw,1.7rem)] italic text-parchment/85">
        {LINES.enterUndervaults}
      </p>
    </div>
  );
}
