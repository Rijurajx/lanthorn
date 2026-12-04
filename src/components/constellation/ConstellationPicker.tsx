"use client";

/**
 * The Constellation: the Archive asks what draws the visitor's eye.
 * Stars are grouped into houses (genres). One house's sky is shown at a time, so the choice
 * never overwhelms. Choosing stars draws faint lines between them. The last house holds the
 * visitor's own stars, and a small form to make one from real Wikipedia Folios.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HOUSES, MIN_STARS, allStars, type HouseId, type Star } from "@/content/constellation";
import { CONSTELLATION, STAR_MAKER } from "@/content/strings";
import { audio } from "@/lib/audio";
import { seeded } from "@/lib/rng";
import { useArchive } from "@/store/archive";
import { Starfield } from "@/components/reach/Starfield";
import { FolioPicker, type PickedFolio } from "@/components/folio/FolioPicker";

interface Props {
  initial: string[];
  onSettle: (ids: string[]) => void;
  onLater?: () => void;
  editing?: boolean;
  /** Open on this house (e.g. "own" to make a star at once). */
  startHouse?: HouseId;
}

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function ConstellationPicker({ initial, onSettle, onLater, editing, startHouse }: Props) {
  const reduce = useReducedMotion();
  const custom = useArchive((s) => s.progress.customStars);
  const unmakeStar = useArchive((s) => s.unmakeStar);
  const stars = useMemo(() => allStars(custom ?? []), [custom]);
  const [chosen, setChosen] = useState<string[]>(initial);
  const [house, setHouse] = useState<HouseId>(startHouse ?? "old-lore");
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onLater?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onLater]);

  const inHouse = stars.filter((s) => s.house === house);
  const countIn = (h: HouseId) => stars.filter((s) => s.house === h && chosen.includes(s.id)).length;

  const toggle = (id: string) => {
    audio.play("candle");
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  };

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

      <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-10 pt-14 sm:px-5 sm:pt-20">
        <motion.header
          className="text-center"
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
        >
          <h2 id="constellation-title" className="font-display text-[clamp(1.6rem,4vw,2.6rem)] text-parchment">
            {CONSTELLATION.title}
          </h2>
          <p className="mt-3 text-[1.1rem] italic text-parchment/75">{editing ? CONSTELLATION.editing : CONSTELLATION.first}</p>
        </motion.header>

        {/* the houses */}
        <div role="tablist" aria-label="Houses of stars" className="-mx-4 mt-7 flex gap-1.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
          {HOUSES.map((h) => {
            const on = h.id === house;
            const n = countIn(h.id);
            return (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setHouse(h.id)}
                className={`relative flex min-h-12 shrink-0 flex-col items-center justify-center rounded-full px-4 leading-tight transition-colors duration-500 ${on ? "text-night" : "text-parchment/70 ring-1 ring-parchment/15 hover:text-parchment"}`}
              >
                {on && <motion.span layoutId="house-tab" className="absolute inset-0 -z-0 rounded-full bg-lantern" transition={{ duration: 0.5, ease: EASE }} />}
                <span className="relative font-display text-[0.9rem]">{h.name}</span>
                <span className={`relative font-caps text-[0.56rem] uppercase tracking-[0.14em] ${on ? "text-night/70" : "text-parchment/45"}`}>{n ? CONSTELLATION.houseCount(n) : h.hint}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={house} className="flex flex-1 flex-col" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: reduce ? 0.1 : 0.45 }}>
            {house === "own" && (
              <StarMaker
                onMade={(id) => {
                  setChosen((c) => [...c, id]);
                  audio.play("rankUp", { force: true });
                }}
              />
            )}
            {house === "own" && inHouse.length === 0 ? (
              <p className="mx-auto mt-6 max-w-[42ch] text-center italic text-parchment/60">{CONSTELLATION.ownEmpty}</p>
            ) : (
              <Sky stars={inHouse} chosen={chosen} onToggle={toggle} firstRef={first} reduce={!!reduce} onUnmake={house === "own" ? (id) => { unmakeStar(id); setChosen((c) => c.filter((x) => x !== id)); } : undefined} />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="sticky bottom-0 mt-6 flex flex-col items-center gap-3 bg-gradient-to-t from-night via-night/90 to-transparent pb-4 pt-6">
          <AnimatePresence mode="wait">
            <motion.p key={ready ? "ready" + chosen.length : chosen.length} className="text-sm italic text-parchment/60" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
              {ready ? CONSTELLATION.chosen(chosen.length) : CONSTELLATION.more(MIN_STARS - chosen.length)}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-4">
            {onLater && (
              <button type="button" onClick={onLater} className="min-h-11 px-3 text-parchment/55 underline-offset-4 transition-colors hover:text-parchment hover:underline">
                {editing ? CONSTELLATION.leave : CONSTELLATION.later}
              </button>
            )}
            <button type="button" disabled={!ready} onClick={() => onSettle(chosen)} className="lantern-button disabled:cursor-not-allowed disabled:opacity-35">
              {CONSTELLATION.settle}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** One house's sky (desktop) or a calm list (phones). */
function Sky({ stars, chosen, onToggle, firstRef, reduce, onUnmake }: { stars: Star[]; chosen: string[]; onToggle: (id: string) => void; firstRef: React.RefObject<HTMLButtonElement | null>; reduce: boolean; onUnmake?: (id: string) => void }) {
  const positions = useMemo(() => {
    const r = seeded(321 + stars.length);
    const cols = Math.min(5, Math.max(3, Math.ceil(stars.length / 2)));
    const rows = Math.ceil(stars.length / cols);
    return stars.map((_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const offset = row % 2 ? 41 / (cols - 1) / 2 : 0;
      return {
        x: Math.min(92, 10 + col * (80 / (cols - 1)) + offset + (r() - 0.5) * 4),
        y: (rows === 1 ? 45 : 16 + row * (68 / Math.max(1, rows - 1))) + (r() - 0.5) * 8,
        size: 0.8 + r() * 0.6,
      };
    });
  }, [stars]);
  const lines = chosen.map((id) => stars.findIndex((s) => s.id === id)).filter((i) => i >= 0).map((i) => positions[i]);

  return (
    <>
      <div className="relative mt-6 hidden flex-1 md:block" style={{ minHeight: "26rem" }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {lines.slice(1).map((pt, i) => {
            const a = lines[i];
            const mx = (a.x + pt.x) / 2;
            const my = Math.min(a.y, pt.y) - 6 - Math.abs(a.x - pt.x) * 0.08;
            return (
              <motion.path key={`${a.x}-${pt.x}`} d={`M ${a.x} ${a.y} Q ${mx} ${my} ${pt.x} ${pt.y}`} fill="none" stroke="#e6b566" strokeOpacity="0.42" strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 1.2, ease: EASE }} />
            );
          })}
        </svg>
        {stars.map((s, i) => {
          const on = chosen.includes(s.id);
          const pos = positions[i];
          return (
            <motion.div key={s.id} className="absolute -translate-x-1/2 -translate-y-[1.375rem]" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.04, ease: EASE }}>
              <button ref={i === 0 ? firstRef : undefined} type="button" aria-pressed={on} onClick={() => onToggle(s.id)} className="group flex flex-col items-center text-center outline-none">
                <span className="relative grid h-11 w-11 place-items-center">
                  <span className={`absolute rounded-full transition-all duration-700 ${on ? "h-11 w-11 bg-[radial-gradient(circle,rgba(230,181,102,0.55),transparent_70%)]" : "h-6 w-6 bg-[radial-gradient(circle,rgba(201,214,242,0.25),transparent_70%)] group-hover:h-9 group-hover:w-9"}`} />
                  <StarGlyph on={on} size={pos.size} />
                </span>
                <span className={`max-w-[10.5rem] font-display text-[0.95rem] leading-tight transition-colors duration-500 ${on ? "text-lantern" : "text-parchment/80 group-hover:text-parchment"}`}>{s.name}</span>
                <span className="hint mt-0.5 max-w-[10.5rem] !whitespace-normal !opacity-70 text-parchment/80">{s.hint}</span>
              </button>
              {onUnmake && (
                <button type="button" onClick={() => onUnmake(s.id)} className="mx-auto mt-1 block min-h-8 px-2 text-[0.75rem] italic text-parchment/40 transition-colors hover:text-rubric">
                  {STAR_MAKER.remove}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:hidden">
        {stars.map((s, i) => {
          const on = chosen.includes(s.id);
          return (
            <li key={s.id} className="flex items-stretch gap-1">
              <button ref={i === 0 ? (el) => void (firstRef.current = el) : undefined} type="button" aria-pressed={on} onClick={() => onToggle(s.id)} className={`flex min-h-14 flex-1 items-center gap-3 rounded-[3px] px-3 py-2 text-left transition-colors duration-500 ${on ? "bg-lantern/10 ring-1 ring-lantern/40" : "bg-deep-stone/40 ring-1 ring-parchment/10"}`}>
                <StarGlyph on={on} size={1} />
                <span className="flex flex-col">
                  <span className={`font-display text-[0.95rem] ${on ? "text-lantern" : "text-parchment/85"}`}>{s.name}</span>
                  <span className="hint !opacity-70 text-parchment/80">{s.hint}</span>
                </span>
              </button>
              {onUnmake && (
                <button type="button" onClick={() => onUnmake(s.id)} aria-label={`${STAR_MAKER.remove}: ${s.name}`} className="grid w-11 place-items-center rounded-[3px] text-parchment/40 ring-1 ring-parchment/10 hover:text-rubric">
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Make a star of your own: a name, a plain line, and the Folios it shines on. */
function StarMaker({ onMade }: { onMade: (id: string) => void }) {
  const makeStar = useArchive((s) => s.makeStar);
  const [name, setName] = useState("");
  const [hint, setHint] = useState("");
  const [seeds, setSeeds] = useState<PickedFolio[]>([]);
  const [error, setError] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || seeds.length === 0) return setError(true);
    const id = makeStar({ name, hint: hint || seeds.map((x) => x.title).slice(0, 2).join(", ").toLowerCase(), seeds: seeds.map((x) => x.title) });
    onMade(id);
    setName("");
    setHint("");
    setSeeds([]);
    setError(false);
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-6 w-full max-w-2xl rounded-[3px] bg-deep-stone/50 p-5 ring-1 ring-parchment/10 sm:p-6">
      <p className="font-display text-lg text-parchment">{STAR_MAKER.title}</p>
      <p className="font-caps text-[0.6rem] uppercase tracking-[0.16em] text-parchment/45">{STAR_MAKER.hint}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-parchment/55">{STAR_MAKER.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder={STAR_MAKER.namePlaceholder} className="min-h-12 rounded-[2px] bg-parchment/[0.06] px-4 text-parchment ring-1 ring-parchment/15 placeholder:italic placeholder:text-parchment/40 focus:outline-none focus:ring-lantern/40" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-parchment/55">{STAR_MAKER.about}</span>
          <input value={hint} onChange={(e) => setHint(e.target.value)} maxLength={60} placeholder={STAR_MAKER.aboutPlaceholder} className="min-h-12 rounded-[2px] bg-parchment/[0.06] px-4 text-parchment ring-1 ring-parchment/15 placeholder:italic placeholder:text-parchment/40 focus:outline-none focus:ring-lantern/40" />
        </label>
      </div>
      <div className="mt-4">
        <FolioPicker value={seeds} onChange={setSeeds} max={6} label={STAR_MAKER.seedsLabel} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className={`text-sm italic ${error ? "text-[#e0a090]" : "text-parchment/45"}`} role={error ? "alert" : undefined}>
          {error ? STAR_MAKER.needOne : " "}
        </p>
        <button type="submit" className="lantern-button !min-h-11">
          {STAR_MAKER.submit}
        </button>
      </div>
    </form>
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
