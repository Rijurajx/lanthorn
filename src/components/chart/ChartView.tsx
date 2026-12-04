"use client";

/**
 * The Chart (docs/04 section 3.8): a hand-drawn parchment map of the Archive's own world.
 * Three regions, each unseen, glimpsed (pencil), visited (inked) or known (inked and tinted).
 * Opening the Chart unrolls it, then inks in what has changed since the last look. The visitor's
 * route crosses it as a thin line of embers. Below Warden the Chart stays in pencil.
 * One layered SVG; no map library.
 */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { RANKS, rankAtLeast, type Rank } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER, chamberOf, type ChamberId } from "@/content/chambers";
import { CHART, LINES, type LabelKey } from "@/content/strings";
import { folioKey, type RegionState } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import { hashString, seeded } from "@/lib/rng";
import { bundledSummary } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";

const W = 1200;
const H = 820;
const SEEN_KEY = "lanthorn.chart.seen";
const KNOWN_AFTER = 5;

interface RegionDef {
  id: ChamberId;
  center: { x: number; y: number };
  outline: string;
  label: { x: number; y: number };
}

const REGIONS: Record<ChamberId, RegionDef> = {
  veiled: {
    id: "veiled",
    center: { x: 330, y: 300 },
    label: { x: 330, y: 160 },
    outline:
      "M 150 300 C 140 230 190 190 240 175 C 300 150 360 170 410 160 C 470 150 520 190 515 250 C 512 300 540 340 505 385 C 470 430 400 420 350 445 C 290 470 220 450 185 410 C 160 380 155 345 150 300 Z",
  },
  echoes: {
    id: "echoes",
    center: { x: 870, y: 320 },
    label: { x: 880, y: 150 },
    outline:
      "M 700 230 C 720 180 790 165 850 175 C 920 185 980 165 1030 200 C 1060 225 1045 270 1065 300 C 1085 340 1060 390 1020 410 C 970 440 900 430 850 450 C 790 470 730 440 712 395 C 695 350 720 320 705 285 C 698 268 694 248 700 230 Z",
  },
  dust: {
    id: "dust",
    center: { x: 590, y: 610 },
    label: { x: 590, y: 760 },
    outline:
      "M 380 600 C 390 545 450 520 510 530 C 570 540 620 515 680 525 C 750 540 810 570 805 625 C 800 680 740 700 690 715 C 630 735 560 725 500 715 C 440 705 395 690 385 650 C 382 635 379 618 380 600 Z",
  },
};

const THRESHOLD = { x: 600, y: 420 };
const REGION_ORDER: RegionState[] = ["unseen", "glimpsed", "visited", "known"];

export function ChartView({ bar }: { bar?: React.ReactNode } = {}) {
  useLanternMode("read");
  const hydrated = useHydrated();
  const rank = useRank();
  const p = useArchive((s) => s.progress);
  const say = useUI((s) => s.say);
  const sheet = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // On narrow screens the sheet is wider than the view: open it centred, not pinned to the left edge.
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const [previous] = useState<Record<ChamberId, RegionState> | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "null") ?? { veiled: "unseen", echoes: "unseen", dust: "unseen" };
    } catch {
      return { veiled: "unseen", echoes: "unseen", dust: "unseen" };
    }
  });
  const inked = rankAtLeast(rank, "warden");

  // What the visitor has read, per region, and the Folio marks inside each one.
  const marks = useMemo(() => {
    const out: { title: string; x: number; y: number; read: boolean; chamber: ChamberId }[] = [];
    for (const id of CHAMBER_ORDER) {
      const r = seeded(hashString(id) + 7);
      const c = REGIONS[id].center;
      CHAMBERS[id].folios.forEach((f, i) => {
        const a = (i / 10) * Math.PI * 2 + r() * 0.5;
        const d = 40 + r() * 75;
        const title = bundledSummary(f.title)?.title ?? f.title;
        out.push({ title, x: c.x + Math.cos(a) * d * 1.15, y: c.y + Math.sin(a) * d * 0.75, read: !!p.folios[folioKey(title)]?.read, chamber: id });
      });
    }
    return out;
  }, [p.folios]);

  const regionState = (id: ChamberId): RegionState => {
    const base = p.regions[id];
    const readHere = marks.filter((m) => m.chamber === id && m.read).length;
    if (base === "visited" && readHere >= KNOWN_AFTER) return "known";
    return base;
  };

  // The ember path: curated steps sit on their mark; Undervault steps drift toward the margins.
  const path = useMemo(() => {
    const pts: { x: number; y: number }[] = [THRESHOLD];
    let lastRegion: ChamberId | null = null;
    for (const step of p.trail.slice(-40)) {
      const m = marks.find((mk) => folioKey(mk.title) === folioKey(step.title));
      if (m) {
        pts.push({ x: m.x, y: m.y });
        lastRegion = m.chamber;
        continue;
      }
      const from = lastRegion ? REGIONS[lastRegion].center : THRESHOLD;
      const r = seeded(hashString(step.title));
      const dx = from.x - THRESHOLD.x || r() - 0.5;
      const dy = from.y - THRESHOLD.y || r() - 0.5;
      const len = Math.hypot(dx, dy) || 1;
      const reach = 180 + Math.min(6, step.depth) * 22 + r() * 40;
      pts.push({
        x: Math.min(W - 60, Math.max(60, from.x + (dx / len) * reach + (r() - 0.5) * 80)),
        y: Math.min(H - 60, Math.max(60, from.y + (dy / len) * reach * 0.7 + (r() - 0.5) * 60)),
      });
    }
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - Math.abs(a.x - b.x) * 0.12;
      d += ` Q ${mx} ${my} ${b.x} ${b.y}`;
    }
    return d;
  }, [p.trail, marks]);

  const undervaultRead = useMemo(() => Object.values(p.folios).filter((f) => f.read && !chamberOf(f.title)).length, [p.folios]);

  // Remember what the visitor saw last time, so only what changed is inked in now.
  useEffect(() => {
    if (!hydrated) return;
    const now = Object.fromEntries(CHAMBER_ORDER.map((id) => [id, regionState(id)]));
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(now));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Unroll, then ink.
  useEffect(() => {
    if (!hydrated || !previous || !sheet.current || !svg.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    audio.play("chart");
    const t = window.setTimeout(() => say(LINES.openChart, 4.5), 900);
    const q = gsap.utils.selector(svg.current);
    if (reduce) {
      gsap.set(q(".ink-mask"), { attr: { r: 900 } });
      gsap.set(q(".ember-path"), { strokeDashoffset: 0 });
      return () => window.clearTimeout(t);
    }
    const tl = gsap.timeline();
    tl.fromTo(sheet.current, { clipPath: "inset(0 0 96% 0)", y: -10 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1.3, ease: "power3.inOut" });
    CHAMBER_ORDER.forEach((id, i) => {
      const was = REGION_ORDER.indexOf(previous[id]);
      const now = REGION_ORDER.indexOf(regionState(id));
      const mask = q(`.ink-mask-${id}`);
      if (now > was) {
        tl.fromTo(mask, { attr: { r: 0 } }, { attr: { r: 520 }, duration: 1.9, ease: "power2.out" }, 1.1 + i * 0.35);
        tl.call(() => audio.play("chart"), [], 1.1 + i * 0.35);
      } else gsap.set(mask, { attr: { r: 520 } });
    });
    const ember = svg.current.querySelector<SVGPathElement>(".ember-path");
    if (ember) {
      const len = ember.getTotalLength();
      gsap.set(q(".ember-path"), { strokeDasharray: len, strokeDashoffset: len });
      tl.to(q(".ember-path"), { strokeDashoffset: 0, duration: Math.min(4, 1.2 + len / 900), ease: "power1.inOut" }, 1.6);
    }
    return () => {
      tl.kill();
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, previous]);

  const regionText = (label: LabelKey) => (
    <ScriptText label={label} tone="paper" wrap className="max-w-[16ch] text-[clamp(0.8rem,1.5vw,1.1rem)] text-ink" />
  );
  const rankLabel = `rank${rank[0].toUpperCase()}${rank.slice(1)}` as LabelKey;

  return (
    <main className="relative min-h-dvh px-2 pb-32 pt-24 sm:px-6 sm:pt-28">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#22262a_0%,#121a1f_45%,#0a0e13_85%)]" />
      <h1 className="sr-only">The Chart</h1>
      {bar}

      <div ref={scroller} className="relative mx-auto max-w-6xl overflow-x-auto [touch-action:pan-x_pan-y_pinch-zoom]">
        <div ref={sheet} className="paper chart-sheet relative mx-auto min-w-[720px] rounded-[2px]" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="A map of the regions you have explored">
            <defs>
              {CHAMBER_ORDER.map((id) => (
                <mask key={id} id={`ink-${id}`} maskUnits="userSpaceOnUse">
                  <circle className={`ink-mask ink-mask-${id}`} cx={REGIONS[id].center.x} cy={REGIONS[id].center.y} r="0" fill="white" filter="url(#ink-rough-strong)" />
                </mask>
              ))}
              <filter id="ember-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            <Frame />
            <SeaAndMargins />

            {CHAMBER_ORDER.map((id) => {
              const state = hydrated ? regionState(id) : "unseen";
              const def = REGIONS[id];
              const showPencil = state !== "unseen";
              const showInk = inked && (state === "visited" || state === "known");
              return (
                <g key={id}>
                  {showPencil && (
                    <g className="text-[#5d5547]" opacity={showInk ? 0.35 : 0.75}>
                      <path d={def.outline} fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="5 4" filter="url(#ink-rough)" />
                      {!showInk && <PencilFeatures id={id} />}
                    </g>
                  )}
                  {showInk && (
                    <g mask={`url(#ink-${id})`}>
                      {state === "known" && <path d={def.outline} fill={CHAMBERS[id].tint} opacity="0.2" />}
                      <path d={def.outline} fill="none" stroke="#2e2418" strokeWidth="2.2" filter="url(#ink-rough)" />
                      <InkFeatures id={id} />
                    </g>
                  )}
                </g>
              );
            })}

            {/* The Threshold: a round room at the heart of the map */}
            <g transform={`translate(${THRESHOLD.x} ${THRESHOLD.y})`} filter="url(#ink-rough)">
              <circle r="22" fill="#e8ddc4" stroke="#2e2418" strokeWidth="1.6" />
              <circle r="11" fill="none" stroke="#2e2418" strokeWidth="1" />
              <path d="M -22 0 H 22 M 0 -22 V 22" stroke="#2e2418" strokeWidth="0.6" opacity="0.6" />
              <circle r="3" fill="#c9772e" />
            </g>

            {/* Folios: an ember for each one read */}
            {hydrated &&
              marks.map((m) => {
                const state = regionState(m.chamber);
                if (state === "unseen" || !m.read) return null;
                return (
                  <g key={m.title}>
                    <circle cx={m.x} cy={m.y} r="7" fill="#c9772e" opacity="0.18" />
                    <circle cx={m.x} cy={m.y} r="3.2" fill="#c9772e">
                      <title>{m.title}</title>
                    </circle>
                  </g>
                );
              })}

            {path && (
              <g>
                <path d={path} className="ember-path" fill="none" stroke="#e6b566" strokeWidth="5" opacity="0.35" filter="url(#ember-glow)" />
                <path d={path} className="ember-path" fill="none" stroke="#c9772e" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}

            <Compass />
          </svg>

          {/* The cartouche: title and rank, in the Archive's script */}
          <div className="pointer-events-none absolute bottom-[7%] left-[6%] flex flex-col items-center rounded-[2px] px-5 py-2.5" style={{ background: "radial-gradient(ellipse, rgba(232,221,196,0.95) 55%, transparent 75%)" }}>
            <ScriptText label="chart" tone="paper" className="font-display text-[clamp(1rem,2vw,1.6rem)] text-ink" />
            <ScriptText label={rankLabel} tone="paper" hint={false} className="mt-0.5 text-[clamp(0.7rem,1.1vw,0.9rem)] italic text-ink/70" />
          </div>

          {/* Regions are doors into their Chambers */}
          {CHAMBER_ORDER.map((id) => {
            const state = hydrated ? regionState(id) : "unseen";
            const def = REGIONS[id];
            const read = marks.filter((m) => m.chamber === id && m.read).length;
            if (state === "unseen") return null;
            return (
              <Link
                key={id}
                href={`/chamber/${id}`}
                className="chart-region group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full px-3 py-1 text-center outline-none"
                style={{ left: `${(def.label.x / W) * 100}%`, top: `${(def.label.y / H) * 100}%` }}
                aria-label={`${CHAMBERS[id].theme}. ${CHART.folioCount(read, 10)}. Enter.`}
              >
                {regionText(CHAMBERS[id].label)}
                <span className="mt-0.5 text-[0.72rem] italic text-ink/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {CHART.folioCount(read, 10)}
                </span>
              </Link>
            );
          })}

          {/* The margins: the Undervaults, unmapped */}
          <span className="chart-margin left-[3.2%] top-1/2 -translate-y-1/2 -rotate-90">{CHART.inkEnds}</span>
          <span className="chart-margin right-[3.2%] top-1/2 -translate-y-1/2 rotate-90">{CHART.inkEnds}</span>
          <span className="chart-margin bottom-[3.4%] left-1/2 -translate-x-1/2">{CHART.inkEnds}</span>
        </div>

        <div className="mx-auto mt-6 flex max-w-2xl flex-col items-center gap-2 text-center">
          {!inked && hydrated && <p className="italic text-parchment/65">{CHART.pencilNote}</p>}
          {undervaultRead > 0 && <p className="text-sm italic text-parchment/50">{CHART.undervaults(undervaultRead)}</p>}
        </div>
      </div>
    </main>
  );
}

/* ---------------- drawing ---------------- */

function Frame() {
  const corner = "M 0 40 C 0 15 15 0 40 0 M 8 40 C 8 20 20 8 40 8 M 18 18 C 26 26 34 22 30 14 C 26 8 16 12 20 20";
  return (
    <g fill="none" stroke="#2e2418" filter="url(#ink-rough)">
      <rect x="18" y="18" width={W - 36} height={H - 36} strokeWidth="2" />
      <rect x="28" y="28" width={W - 56} height={H - 56} strokeWidth="0.8" opacity="0.7" />
      {[
        [28, 28, 0],
        [W - 28, 28, 90],
        [W - 28, H - 28, 180],
        [28, H - 28, 270],
      ].map(([x, y, rot]) => (
        <path key={`${x}-${y}`} d={corner} transform={`translate(${x} ${y}) rotate(${rot})`} strokeWidth="1.2" />
      ))}
    </g>
  );
}

function SeaAndMargins() {
  const waves = useMemo(() => {
    const r = seeded(99);
    return Array.from({ length: 26 }, () => ({ x: 1070 + r() * 90, y: 120 + r() * 520 }));
  }, []);
  return (
    <g fill="none" stroke="#31408c" strokeWidth="1" opacity="0.4" filter="url(#ink-rough)">
      {waves.map((w, i) => (
        <path key={i} d={`M ${w.x} ${w.y} q 6 -5 12 0 q 6 5 12 0`} />
      ))}
      {/* a serpent in the margin, as old maps had */}
      <path d="M 1080 640 c 10 -18 22 -18 30 0 c 8 18 20 18 30 0 c 6 -12 14 -14 20 -6" stroke="#2e2418" strokeWidth="1.6" opacity="0.8" />
      <circle cx="1162" cy="634" r="1.6" fill="#2e2418" stroke="none" />
    </g>
  );
}

function Compass() {
  return (
    <g transform="translate(1070 715)" filter="url(#ink-rough)">
      <circle r="44" fill="none" stroke="#2e2418" strokeWidth="1" />
      <circle r="36" fill="none" stroke="#2e2418" strokeWidth="0.6" />
      <path d="M 0 -52 L 7 0 L 0 52 L -7 0 Z" fill="#e8ddc4" stroke="#2e2418" strokeWidth="1" />
      <path d="M 0 -52 L 7 0 L -7 0 Z" fill="#8e2f23" />
      <path d="M -52 0 L 0 -6 L 52 0 L 0 6 Z" fill="#e8ddc4" stroke="#2e2418" strokeWidth="1" />
      <path d="M -30 -30 L 4 -4 M 30 -30 L -4 -4 M -30 30 L 4 4 M 30 30 L -4 4" stroke="#2e2418" strokeWidth="0.6" />
      <text y="-58" textAnchor="middle" fontSize="14" fill="#2e2418" fontFamily="var(--font-display)">
        N
      </text>
    </g>
  );
}

function features(id: ChamberId) {
  const r = seeded(hashString(`f-${id}`));
  const c = REGIONS[id].center;
  return Array.from({ length: id === "echoes" ? 26 : 14 }, () => ({
    x: c.x + (r() - 0.5) * 300,
    y: c.y + (r() - 0.5) * 190,
    s: 0.7 + r() * 0.6,
  })).filter((f) => Math.hypot((f.x - c.x) / 165, (f.y - c.y) / 110) < 1);
}

function InkFeatures({ id }: { id: ChamberId }) {
  const fs = useMemo(() => features(id), [id]);
  return (
    <g filter="url(#ink-rough)" stroke="#2e2418" fill="none">
      {fs.map((f, i) =>
        id === "veiled" ? (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
            <path d="M -18 10 L 0 -16 L 18 10" strokeWidth="1.6" />
            <path d="M 0 -16 L 4 10 M 3 -10 L 8 10 M 6 -6 L 12 10" strokeWidth="0.7" opacity="0.8" />
          </g>
        ) : id === "echoes" ? (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
            <path d="M 0 -12 C 8 -10 9 2 0 4 C -9 2 -8 -10 0 -12 Z" strokeWidth="1.2" />
            <path d="M 0 4 V 10" strokeWidth="1" />
          </g>
        ) : (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
            {i % 3 === 0 ? (
              <path d="M -10 8 V -6 M -4 8 V -2 M 2 8 V -8 M 8 8 V -4 M -13 -8 H 11" strokeWidth="1.3" />
            ) : (
              <path d="M -16 4 C -8 -2 0 -2 8 4 M -6 10 C 2 6 10 6 16 10" strokeWidth="0.9" opacity="0.8" />
            )}
          </g>
        ),
      )}
    </g>
  );
}

function PencilFeatures({ id }: { id: ChamberId }) {
  const fs = useMemo(() => features(id).filter((_, i) => i % 3 === 0), [id]);
  return (
    <g stroke="currentColor" fill="none" strokeWidth="0.8" strokeDasharray="3 3">
      {fs.map((f, i) => (
        <path key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`} d={id === "veiled" ? "M -14 8 L 0 -12 L 14 8" : id === "echoes" ? "M 0 -10 C 7 -8 7 2 0 3 C -7 2 -7 -8 0 -10 Z" : "M -12 4 C -4 -2 4 -2 12 4"} />
      ))}
    </g>
  );
}

export const CHART_RANKS: Rank[] = [...RANKS];
