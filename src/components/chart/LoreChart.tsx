"use client";

/**
 * A lore's own map: one island of parchment, drawn from the lore's id so it is always the same
 * shape. Each Folio is a place, marked with the lore's sign (peaks, trees, columns, waves, stars
 * or towers). Places already walked are inked, the rest are still in pencil, and an ember path
 * joins the walked places in the order the visitor walked them. Click a place to go there.
 */

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CHART, CHART_MAPS } from "@/content/strings";
import { folioKey, type Progress } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import type { LoreView } from "@/lib/lores";
import { hashString, seeded } from "@/lib/rng";
import { folioHref } from "@/lib/routes";
import { moodPath } from "@/components/lore/MoodGlyph";

const W = 1200;
const H = 820;
const EASE = [0.22, 0.61, 0.36, 1] as const;

export function LoreChart({ lore, progress }: { lore: LoreView; progress: Progress }) {
  const router = useRouter();
  const reduce = useReducedMotion();

  const { coast, places } = useMemo(() => {
    const r = seeded(hashString(lore.id) + 11);
    // The coast: a closed, wobbling loop around the middle of the sheet.
    const pts: [number, number][] = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 0.78 + r() * 0.24;
      pts.push([W / 2 + Math.cos(a) * 470 * k, H / 2 + Math.sin(a) * 300 * k]);
    }
    const coast = pts
      .map((pt, i) => {
        const next = pts[(i + 1) % n];
        const mx = (pt[0] + next[0]) / 2;
        const my = (pt[1] + next[1]) / 2;
        return i === 0 ? `M ${mx} ${my}` : `Q ${pt[0]} ${pt[1]} ${mx} ${my}`;
      })
      .join(" ")
      .concat(` Q ${pts[0][0]} ${pts[0][1]} ${(pts[0][0] + pts[1][0]) / 2} ${(pts[0][1] + pts[1][1]) / 2} Z`);

    // Places: a jittered grid inside the island, so labels rarely collide.
    const count = lore.folios.length;
    const cols = Math.max(2, Math.ceil(Math.sqrt(count * 1.6)));
    const rows = Math.max(1, Math.ceil(count / cols));
    const places = lore.folios.map((f, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = W / 2 - 340 + (cols === 1 ? 340 : (col / (cols - 1)) * 680) + (r() - 0.5) * 50 + (row % 2 ? 30 : -30);
      const y = H / 2 - 190 + (rows === 1 ? 190 : (row / (rows - 1)) * 380) + (r() - 0.5) * 40;
      return { title: f.title, x, y, read: !!progress.folios[folioKey(f.title)]?.read };
    });
    return { coast, places };
  }, [lore.id, lore.folios, progress.folios]);

  // The ember path follows the trail, through this lore's walked places only.
  const path = useMemo(() => {
    const at = new Map(places.map((pl) => [folioKey(pl.title), pl]));
    const seen = new Set<string>();
    const steps = progress.trail
      .map((t) => folioKey(t.title))
      .filter((k) => at.has(k) && !seen.has(k) && (seen.add(k), true))
      .map((k) => at.get(k)!);
    if (steps.length < 2) return null;
    return steps.map((s, i) => `${i ? "L" : "M"} ${s.x.toFixed(1)} ${(s.y + 6).toFixed(1)}`).join(" ");
  }, [places, progress.trail]);

  const go = (title: string) => {
    audio.play("folio");
    router.push(folioHref(title, { depth: 1, via: "gallery" }));
  };

  if (lore.folios.length === 0) return <p className="py-20 text-center italic text-parchment/60">{CHART_MAPS.empty}</p>;

  return (
    <motion.div
      className="paper chart-sheet relative mx-auto min-w-[720px] rounded-[2px]"
      style={{ aspectRatio: `${W} / ${H}`, transformOrigin: "left center" }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scaleX: 0.08 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: reduce ? 0.3 : 1.4, ease: EASE }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label={`A map of ${lore.name}`}>
        <defs>
          <filter id="lore-ember-glow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect x="28" y="28" width={W - 56} height={H - 56} fill="none" stroke="#2e2418" strokeOpacity="0.55" strokeWidth="2" filter="url(#ink-rough)" />
        <rect x="40" y="40" width={W - 80} height={H - 80} fill="none" stroke="#2e2418" strokeOpacity="0.3" strokeWidth="1" />
        {/* sea hatching around the coast */}
        <g stroke={lore.tint} strokeOpacity="0.35" strokeWidth="1.2" fill="none">
          {Array.from({ length: 14 }, (_, i) => {
            const y = 80 + i * 50;
            return <path key={i} d={`M ${70 + (i % 3) * 20} ${y} q 10 -6 20 0 t 20 0 M ${W - 130 - (i % 2) * 24} ${y + 12} q 10 -6 20 0 t 20 0`} />;
          })}
        </g>
        <motion.path d={coast} fill={lore.tint} fillOpacity="0.08" stroke="#2e2418" strokeWidth="2.4" strokeLinejoin="round" filter="url(#ink-rough)" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 2.2, delay: 0.5, ease: "easeInOut" }} />
        {path && (
          <g>
            <motion.path d={path} fill="none" stroke="#e6b566" strokeWidth="5" opacity="0.35" filter="url(#lore-ember-glow)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 1.6 }} />
            <motion.path d={path} fill="none" stroke="#c9772e" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 0" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 1.6 }} />
          </g>
        )}
        {places.map((pl, i) => (
          <motion.g
            key={pl.title}
            role="link"
            tabIndex={0}
            aria-label={`${pl.title}, ${pl.read ? CHART_MAPS.placeRead : CHART_MAPS.placeUnread}`}
            className="chart-place cursor-pointer outline-none"
            onClick={() => go(pl.title)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go(pl.title))}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1 + i * 0.05 }}
          >
            <circle cx={pl.x} cy={pl.y} r="34" fill="transparent" />
            <g transform={`translate(${pl.x - 18} ${pl.y - 26}) scale(1.5)`} stroke={pl.read ? "#2e2418" : "#7a6f5e"} strokeOpacity={pl.read ? 0.95 : 0.55} strokeDasharray={pl.read ? undefined : "2 2"} strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#ink-rough)">
              <path d={moodPath(lore.mood)} />
            </g>
            {pl.read && <circle cx={pl.x} cy={pl.y + 6} r="3.6" fill="#c9772e" />}
            <text x={pl.x} y={pl.y + 28} textAnchor="middle" className="chart-place-label" fill={pl.read ? "#2e2418" : "#6b6150"} fontSize="15" fontStyle={pl.read ? "normal" : "italic"}>
              {pl.title.length > 26 ? pl.title.slice(0, 24) + "…" : pl.title}
            </text>
          </motion.g>
        ))}
        {/* compass */}
        <g transform={`translate(${W - 120} ${H - 120})`} stroke="#2e2418" strokeOpacity="0.6" fill="none">
          <circle r="28" />
          <path d="M0 -36 L5 0 L0 36 L-5 0 Z" fill="#2e2418" fillOpacity="0.25" />
          <text y="-44" textAnchor="middle" fontSize="14" fill="#2e2418" stroke="none">
            N
          </text>
        </g>
      </svg>
      <div className="pointer-events-none absolute bottom-[7%] left-[6%] flex flex-col items-start rounded-[2px] px-4 py-2" style={{ background: "radial-gradient(ellipse, rgba(232,221,196,0.95) 55%, transparent 78%)" }}>
        <span className="font-display text-[clamp(1rem,2vw,1.5rem)] text-ink">{lore.name}</span>
        {lore.about && <span className="max-w-[28ch] text-[clamp(0.7rem,1.1vw,0.9rem)] italic text-ink/65">{lore.about}</span>}
      </div>
      <span className="chart-margin left-[3.2%] top-1/2 -translate-y-1/2 -rotate-90">{CHART.inkEnds}</span>
      <span className="chart-margin right-[3.2%] top-1/2 -translate-y-1/2 rotate-90">{CHART.inkEnds}</span>
    </motion.div>
  );
}
