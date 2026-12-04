"use client";

/** A lore as a small parchment door: its ink, its mark, its name, how much of it is walked. */

import Link from "next/link";
import { motion } from "motion/react";
import { LORES } from "@/content/strings";
import type { Progress } from "@/lib/ascent";
import { loreProgress, type LoreView } from "@/lib/lores";
import { chartHref } from "@/lib/routes";
import { MoodGlyph } from "./MoodGlyph";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function LoreCard({ lore, progress, index = 0 }: { lore: LoreView; progress: Progress; index?: number }) {
  const { read, total } = loreProgress(lore, progress);
  const frac = total ? read / total : 0;
  return (
    <motion.li className="group relative" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.7, ease: EASE }}>
      <Link href={lore.href} className="relative block overflow-hidden rounded-[3px] p-5 pb-5 ring-1 ring-parchment/12 transition-[transform,box-shadow] duration-700 ease-[var(--ease-weight)] group-hover:-translate-y-1 group-hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,0.95)] focus-visible:ring-lantern/60" style={{ background: `linear-gradient(160deg, ${lore.tint}55, #121a1f 70%)` }}>
        <span aria-hidden className="absolute -right-3 -top-3 text-parchment/10 transition-transform duration-700 group-hover:rotate-6 group-hover:scale-110">
          <MoodGlyph mood={lore.mood} size={96} />
        </span>
        <span className="relative text-parchment/70">
          <MoodGlyph mood={lore.mood} size={26} />
        </span>
        <p className="relative mt-3 font-display text-[1.15rem] leading-tight text-parchment">{lore.name}</p>
        <p className="relative mt-1 line-clamp-2 min-h-[2.6em] text-[0.92rem] italic text-parchment/60">{lore.about}</p>
        <div className="relative mt-4 h-px overflow-hidden bg-parchment/10" aria-hidden>
          <div className="h-full bg-gradient-to-r from-ember to-lantern transition-[width] duration-1000" style={{ width: `${frac * 100}%` }} />
        </div>
        <p className="relative mt-2 pr-24 text-[0.78rem] italic text-parchment/45">{LORES.read(read, total)}</p>
      </Link>
      <Link href={chartHref(lore.id)} className="absolute bottom-3.5 right-4 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#0e151b]/60 px-3.5 text-[0.78rem] text-parchment/65 ring-1 ring-parchment/15 transition-colors hover:text-lantern hover:ring-lantern/40">
        <MoodGlyph mood={lore.mood} size={13} />
        {LORES.openMap}
      </Link>
    </motion.li>
  );
}
