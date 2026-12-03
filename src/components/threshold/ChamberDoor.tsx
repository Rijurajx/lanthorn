"use client";

/** An arched door off the round room, one per Chamber. Dim and sealed until the right rank. */

import { useRef } from "react";
import gsap from "gsap";
import { CHAMBERS, type ChamberId } from "@/content/chambers";
import { LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { useUI } from "@/store/ui";
import { ScriptText } from "@/components/script/ScriptText";
import { SealMark } from "@/components/chrome/Icons";

interface Props {
  id: ChamberId;
  lit: boolean;
  visited: boolean;
  style: React.CSSProperties;
  onEnter: (id: ChamberId, el: HTMLElement) => void;
}

export function ChamberDoor({ id, lit, visited, style, onEnter }: Props) {
  const chamber = CHAMBERS[id];
  const ref = useRef<HTMLButtonElement>(null);
  const say = useUI((s) => s.say);

  const knock = () => {
    audio.play("locked");
    say(LINES.lockedChamber, 4);
    if (ref.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(ref.current, { x: 0 }, { x: 0, keyframes: { x: [0, -4, 3, -2, 1, 0] }, duration: 0.6, ease: "power1.out" });
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => (lit ? onEnter(id, ref.current!) : knock())}
      aria-label={`${chamber.theme}${lit ? "" : ". Sealed."}`}
      className={`door group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none ${lit ? "door--lit" : "door--sealed"}`}
      style={{ ...style, ["--tint" as string]: chamber.tint }}
    >
      <svg viewBox="0 0 120 190" className="w-full overflow-visible transition-transform duration-700 ease-out group-hover:-translate-y-1 group-active:scale-[0.98]" aria-hidden>
        <defs>
          <radialGradient id={`door-light-${id}`} cx="50%" cy="78%" r="75%">
            <stop offset="0" stopColor="#f4dfae" stopOpacity={lit ? 0.95 : 0.06} />
            <stop offset="0.35" stopColor={chamber.tint} stopOpacity={lit ? 0.75 : 0.12} />
            <stop offset="1" stopColor="#0c1118" stopOpacity="1" />
          </radialGradient>
          <clipPath id={`door-clip-${id}`}>
            <path d="M18 186 V70 C18 30 40 10 60 10 C80 10 102 30 102 70 V186 Z" />
          </clipPath>
        </defs>
        {/* outer stone arch */}
        <path
          d="M4 190 V66 C4 22 32 0 60 0 C88 0 116 22 116 66 V190"
          fill="#1b2a30"
          stroke="#3c5a5e"
          strokeWidth="2"
          filter="url(#ink-rough)"
        />
        <path d="M4 190 V66 C4 22 32 0 60 0 C88 0 116 22 116 66 V190" fill="url(#hatch)" className="text-[#0c1118]" opacity="0.55" />
        {/* the doorway */}
        <path d="M18 186 V70 C18 30 40 10 60 10 C80 10 102 30 102 70 V186 Z" fill={`url(#door-light-${id})`} />
        <g clipPath={`url(#door-clip-${id})`}>
          {/* a stair receding into the light */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={18 + i * 6} y={150 + i * 8} width={84 - i * 12} height="2" fill="#0c1118" opacity={0.3 + i * 0.1} />
          ))}
          <rect x="18" y="10" width="84" height="176" fill="url(#hatch-fine)" className="text-[#0c1118]" opacity={lit ? 0.18 : 0.5} />
          <rect x="18" y="10" width="84" height="176" className="door-glow" fill={chamber.tint} opacity="0" />
        </g>
        {/* keystone */}
        <path d="M52 0 L68 0 L65 14 L55 14 Z" fill="#3c5a5e" stroke="#0c1118" strokeWidth="1" filter="url(#ink-rough)" />
        {visited && <circle cx="60" cy="7" r="2.2" fill="var(--ember)" className="ember-twinkle" />}
      </svg>
      {!lit && (
        <span className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 text-stone-teal/80">
          <SealMark size={30} />
        </span>
      )}
      <ScriptText
        label={chamber.label}
        wrap
        className={`door-label w-[150%] max-w-[22ch] mt-[0.6cqw] text-[clamp(0.68rem,1.15cqw,1.05rem)] leading-tight transition duration-700 ${
          lit ? "text-parchment/85 group-hover:text-lantern" : "text-parchment/35"
        }`}
      />
    </button>
  );
}
