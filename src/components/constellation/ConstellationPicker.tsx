"use client";

/**
 * The Constellation: the Archive asks what draws the visitor's eye.
 * Eighteen stars on the night sky. Choosing stars draws faint lines between them, so the
 * visitor's interests become a constellation of their own. Three or more, then they settle.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MIN_STARS, STARS } from "@/content/constellation";
import { audio } from "@/lib/audio";
import { seeded } from "@/lib/rng";
import { Starfield } from "@/components/reach/Starfield";

interface Props {
  initial: string[];
  onSettle: (ids: string[]) => void;
  onLater?: () => void;
  editing?: boolean;
}

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function ConstellationPicker({ initial, onSettle, onLater, editing }: Props) {
  const reduce = useReducedMotion();
  const [chosen, setChosen] = useState<string[]>(initial);
  const first = useRef<HTMLButtonElement>(null);

  // Stable, hand-placed-looking positions in a wide field (desktop) with a calm jitter.
  const positions = useMemo(() => {
    const r = seeded(321);
    const cols = 6;
    return STARS.map((_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      return {
        x: 9 + col * (82 / (cols - 1)) + (r() - 0.5) * 3,
        y: 18 + row * 30 + (r() - 0.5) * 9,
        size: 0.8 + r() * 0.6,
      };
    });
  }, []);

  useEffect(() => {
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onLater?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLater]);

  const toggle = (id: string) => {
    audio.play("candle");
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  };

  // Lines join chosen stars in the order they were chosen.
  const lines = chosen
    .map((id) => STARS.findIndex((s) => s.id === id))
    .filter((i) => i >= 0)
    .map((i) => positions[i]);

  const ready = chosen.length >= MIN_STARS;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="constellation-title"
      className="fixed inset-0 z-[75] overflow-y-auto bg-night"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
      transition={{ duration: 1 }}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <Starfield className="opacity-70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_110%,rgba(27,42,48,0.7),transparent_60%)]" />
      </div>

      <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-5 pb-10 pt-16 sm:pt-20">
        <motion.header
          className="text-center"
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
        >
          <h2 id="constellation-title" className="font-display text-[clamp(1.6rem,4vw,2.6rem)] text-parchment">
            The Constellation
          </h2>
          <p className="mt-3 text-[1.1rem] italic text-parchment/75">
            {editing ? "Your stars, as you left them. Change them as you like." : "What draws your eye? Choose three stars, or more."}
          </p>
        </motion.header>

        {/* Desktop: a sky. Phones: a calm list of the same stars. */}
        <div className="relative mt-8 hidden flex-1 md:block" style={{ minHeight: "30rem", marginBottom: "1.5rem" }}>
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {lines.slice(1).map((pt, i) => {
              const a = lines[i];
              const mx = (a.x + pt.x) / 2;
              const my = Math.min(a.y, pt.y) - 6 - Math.abs(a.x - pt.x) * 0.08;
              return (
                <motion.path
                  key={`${a.x}-${pt.x}`}
                  d={`M ${a.x} ${a.y} Q ${mx} ${my} ${pt.x} ${pt.y}`}
                  fill="none"
                  stroke="#e6b566"
                  strokeOpacity="0.42"
                  strokeWidth="1"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduce ? 0 : 1.2, ease: EASE }}
                />
              );
            })}
          </svg>
          {STARS.map((s, i) => {
            const on = chosen.includes(s.id);
            const pos = positions[i];
            return (
              <motion.button
                ref={i === 0 ? first : undefined}
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                className="group absolute flex -translate-x-1/2 -translate-y-[1.375rem] flex-col items-center text-center outline-none"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.5 + i * 0.04, ease: EASE }}
              >
                <span className="relative grid h-11 w-11 place-items-center">
                  <span
                    className={`absolute rounded-full transition-all duration-700 ${
                      on ? "h-11 w-11 bg-[radial-gradient(circle,rgba(230,181,102,0.55),transparent_70%)]" : "h-6 w-6 bg-[radial-gradient(circle,rgba(201,214,242,0.25),transparent_70%)] group-hover:h-9 group-hover:w-9"
                    }`}
                  />
                  <StarGlyph on={on} size={pos.size} />
                </span>
                <span className={`max-w-[10.5rem] font-display text-[0.95rem] leading-tight transition-colors duration-500 ${on ? "text-lantern" : "text-parchment/80 group-hover:text-parchment"}`}>
                  {s.name}
                </span>
                <span className="hint mt-0.5 max-w-[10.5rem] !whitespace-normal !opacity-70 text-parchment/80">{s.hint}</span>
              </motion.button>
            );
          })}
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:hidden">
          {STARS.map((s, i) => {
            const on = chosen.includes(s.id);
            return (
              <li key={s.id}>
                <button
                  ref={i === 0 ? (el) => void (first.current = el) : undefined}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(s.id)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-[3px] px-3 py-2 text-left transition-colors duration-500 ${
                    on ? "bg-lantern/10 ring-1 ring-lantern/40" : "bg-deep-stone/40 ring-1 ring-parchment/10"
                  }`}
                >
                  <StarGlyph on={on} size={1} />
                  <span className="flex flex-col">
                    <span className={`font-display text-[0.95rem] ${on ? "text-lantern" : "text-parchment/85"}`}>{s.name}</span>
                    <span className="hint !opacity-70 text-parchment/80">{s.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sticky bottom-0 mt-8 flex flex-col items-center gap-3 bg-gradient-to-t from-night via-night/90 to-transparent pb-4 pt-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={ready ? "ready" : chosen.length}
              className="text-sm italic text-parchment/60"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
            >
              {ready ? `${chosen.length} stars chosen.` : `Choose ${MIN_STARS - chosen.length} more.`}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-4">
            {onLater && (
              <button type="button" onClick={onLater} className="min-h-11 px-3 text-parchment/55 underline-offset-4 transition-colors hover:text-parchment hover:underline">
                {editing ? "Leave them" : "Not now"}
              </button>
            )}
            <button
              type="button"
              disabled={!ready}
              onClick={() => onSettle(chosen)}
              className="lantern-button disabled:cursor-not-allowed disabled:opacity-35"
            >
              Let the stars settle
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StarGlyph({ on, size }: { on: boolean; size: number }) {
  const s = 18 * size;
  return (
    <svg width={s} height={s} viewBox="-10 -10 20 20" aria-hidden className={`relative transition-transform duration-700 ${on ? "scale-125" : ""}`}>
      <path d="M0 -9 L1.3 -1.3 L9 0 L1.3 1.3 L0 9 L-1.3 1.3 L-9 0 L-1.3 -1.3 Z" fill={on ? "#ffe9bd" : "#c9d6f2"} opacity={on ? 1 : 0.75} />
      <circle r={on ? 2 : 1.3} fill="#fffaf0" />
    </svg>
  );
}
