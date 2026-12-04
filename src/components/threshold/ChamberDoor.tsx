"use client";

/**
 * An arched door off the round room, one per Chamber.
 * Drawn in stone and oak: an arch of cut voussoirs on two stacked jambs, a keystone set with the
 * Chamber's ink, and an oak door bound in iron. An open door stands ajar on warm light that
 * spills across the floor, and swings a little wider when approached. A sealed door is shut,
 * banded, and closed with wax; trying it rattles it, then shows its Chamber and what opens it.
 */

import { useRouter } from "next/navigation";
import { useMemo, useRef } from "react";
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

/** Arch geometry (viewBox 120 x 200). */
const CX = 60;
const SPRING = 70; // where the arch springs from the jambs
const R_OUT = 56;
const R_IN = 41;
const FLOOR = 192;

function voussoirs(n = 9) {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI - (i / n) * Math.PI;
    const a1 = Math.PI - ((i + 1) / n) * Math.PI;
    const p = (r: number, a: number) => `${(CX + Math.cos(a) * r).toFixed(2)} ${(SPRING - Math.sin(a) * r).toFixed(2)}`;
    out.push(`M ${p(R_IN, a0)} L ${p(R_OUT, a0)} A ${R_OUT} ${R_OUT} 0 0 1 ${p(R_OUT, a1)} L ${p(R_IN, a1)} A ${R_IN} ${R_IN} 0 0 0 ${p(R_IN, a0)} Z`);
  }
  return out;
}

/** The doorway opening: straight sides, round head. */
const OPENING = `M ${CX - R_IN} ${FLOOR} V ${SPRING} A ${R_IN} ${R_IN} 0 0 1 ${CX + R_IN} ${SPRING} V ${FLOOR} Z`;

export function ChamberDoor({ id, lit, visited, style, onEnter }: Props) {
  const chamber = CHAMBERS[id];
  const ref = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const say = useUI((s) => s.say);
  const stones = useMemo(() => voussoirs(), []);

  const knock = () => {
    audio.play("locked");
    say(LINES.lockedChamber, 4);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ref.current && !reduce) {
      gsap.fromTo(ref.current.querySelector(".door-leaf"), { x: 0 }, { keyframes: { x: [0, -2.5, 2, -1.2, 0.6, 0] }, duration: 0.55, ease: "power1.out" });
    }
    window.setTimeout(() => router.push(`/chamber/${id}`), reduce ? 200 : 900);
  };

  const ink = chamber.tint;

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => (lit ? onEnter(id, ref.current!) : knock())}
      aria-label={`${chamber.theme}${lit ? "" : ". Sealed."}`}
      className={`door group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none ${lit ? "door--lit" : "door--sealed"}`}
      style={{ ...style, ["--tint" as string]: ink }}
    >
      <svg viewBox="0 0 120 214" className="w-full overflow-visible transition-transform duration-700 ease-out group-hover:-translate-y-1 group-active:scale-[0.985]" aria-hidden>
        <defs>
          <radialGradient id={`door-light-${id}`} cx="50%" cy="85%" r="80%">
            <stop offset="0" stopColor="#fbecc4" stopOpacity={lit ? 1 : 0.04} />
            <stop offset="0.3" stopColor="#e6b566" stopOpacity={lit ? 0.85 : 0.06} />
            <stop offset="0.65" stopColor={ink} stopOpacity={lit ? 0.6 : 0.15} />
            <stop offset="1" stopColor="#070a0e" stopOpacity="1" />
          </radialGradient>
          <linearGradient id={`door-oak-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3b2a1c" />
            <stop offset="0.5" stopColor="#4a3524" />
            <stop offset="1" stopColor="#2c1f15" />
          </linearGradient>
          <linearGradient id={`door-stone-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#33494e" />
            <stop offset="1" stopColor="#1d2b30" />
          </linearGradient>
          <radialGradient id={`door-spill-${id}`} cx="50%" cy="0%" r="100%">
            <stop offset="0" stopColor="#f1d79c" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#e6b566" stopOpacity="0.18" />
            <stop offset="1" stopColor="#e6b566" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`door-clip-${id}`}>
            <path d={OPENING} />
          </clipPath>
          <filter id={`door-blur-${id}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* light spilling onto the floor of the round room */}
        {lit && <path className="door-spill" d={`M ${CX - R_IN + 2} ${FLOOR} L ${CX + R_IN - 2} ${FLOOR} L ${CX + R_IN + 26} 214 L ${CX - R_IN - 26} 214 Z`} fill={`url(#door-spill-${id})`} filter={`url(#door-blur-${id})`} />}

        {/* the doorway and what lies beyond it */}
        <path d={OPENING} fill={`url(#door-light-${id})`} />
        <g clipPath={`url(#door-clip-${id})`}>
          {/* a stair going down into the Chamber */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={CX - R_IN + 4 + i * 4} y={FLOOR - 50 + i * 8} width={2 * R_IN - 8 - i * 8} height="1.6" fill="#0c1118" opacity={lit ? 0.22 + i * 0.08 : 0.5} />
          ))}
          <rect x={CX - R_IN} y="20" width={2 * R_IN} height={FLOOR} className="door-glow" fill={ink} opacity="0" />

          {/* the oak door: ajar on its left hinge when open, shut and banded when sealed */}
          <g className="door-leaf" style={{ transformOrigin: `${CX - R_IN}px ${SPRING}px` }}>
            <g className={lit ? "door-leaf-swing" : undefined}>
              <path d={OPENING} fill={`url(#door-oak-${id})`} filter="url(#ink-rough)" />
              {/* planks */}
              {[-27, -13.5, 0, 13.5, 27].map((dx) => (
                <line key={dx} x1={CX + dx} y1={SPRING - Math.sqrt(Math.max(0, R_IN * R_IN - dx * dx)) + 2} x2={CX + dx} y2={FLOOR} stroke="#1a120b" strokeWidth="0.9" opacity="0.7" />
              ))}
              {/* grain */}
              {[-20, -6, 8, 21].map((dx, i) => (
                <path key={dx} d={`M ${CX + dx} ${SPRING - 10 + i * 6} q 2 30 -1 60 q -2 30 1 58`} fill="none" stroke="#5c4330" strokeWidth="0.5" opacity="0.5" />
              ))}
              {/* iron straps with rivets */}
              {[SPRING + 14, FLOOR - 30].map((y) => (
                <g key={y}>
                  <rect x={CX - R_IN} y={y} width={2 * R_IN} height="5" fill="#22252a" stroke="#0c0d10" strokeWidth="0.6" />
                  {[-34, -20, -6, 8, 22, 36].map((dx) => (
                    <circle key={dx} cx={CX + dx} cy={y + 2.5} r="1" fill="#4a4f57" />
                  ))}
                </g>
              ))}
              {/* ring pull */}
              <circle cx={CX + 26} cy={(SPRING + FLOOR) / 2 + 8} r="5" fill="none" stroke="#2b2e33" strokeWidth="1.8" />
              <circle cx={CX + 26} cy={(SPRING + FLOOR) / 2 + 2.5} r="1.6" fill="#2b2e33" />
            </g>
          </g>
        </g>

        {/* the jambs: stacked, slightly uneven blocks */}
        {[-1, 1].map((side) => {
          const x = side < 0 ? CX - R_OUT : CX + R_IN;
          const w = R_OUT - R_IN;
          const blocks = [SPRING, SPRING + 22, SPRING + 47, SPRING + 70, SPRING + 96, FLOOR];
          return (
            <g key={side}>
              {blocks.slice(0, -1).map((y, i) => (
                <rect key={y} x={x + (i % 2 ? (side < 0 ? 1.5 : -1.5) : 0)} y={y} width={w} height={blocks[i + 1] - y - 1} fill={`url(#door-stone-${id})`} stroke="#0c1118" strokeWidth="0.9" filter="url(#ink-rough)" />
              ))}
            </g>
          );
        })}

        {/* the arch of cut stones */}
        {stones.map((d, i) => (
          <path key={i} d={d} fill={`url(#door-stone-${id})`} stroke="#0c1118" strokeWidth="0.9" filter="url(#ink-rough)" />
        ))}
        {/* keystone, set with the Chamber's ink */}
        <path d={`M ${CX - 8} ${SPRING - R_OUT - 4} L ${CX + 8} ${SPRING - R_OUT - 4} L ${CX + 5.5} ${SPRING - R_IN + 3} L ${CX - 5.5} ${SPRING - R_IN + 3} Z`} fill="#3c5a5e" stroke="#0c1118" strokeWidth="1" filter="url(#ink-rough)" />
        <circle cx={CX} cy={SPRING - R_OUT + 5} r="3" fill={ink} opacity="0.95" />
        {visited && <circle cx={CX} cy={SPRING - R_OUT + 5} r="1.6" fill="var(--ember)" className="ember-twinkle" />}

        {/* the threshold step */}
        <path d={`M ${CX - R_OUT - 3} ${FLOOR} H ${CX + R_OUT + 3} L ${CX + R_OUT} ${FLOOR + 6} H ${CX - R_OUT} Z`} fill="#25353a" stroke="#0c1118" strokeWidth="0.8" />
      </svg>
      {!lit && (
        <span className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 text-rubric/90 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
          <SealMark size={26} />
        </span>
      )}
      <ScriptText
        label={chamber.label}
        wrap
        className={`door-label mt-[0.6cqw] w-[150%] max-w-[22ch] text-[clamp(0.68rem,1.15cqw,1.05rem)] leading-tight transition duration-700 ${lit ? "text-parchment/90 group-hover:text-lantern" : "text-parchment/45 group-hover:text-parchment/70"}`}
      />
    </button>
  );
}
