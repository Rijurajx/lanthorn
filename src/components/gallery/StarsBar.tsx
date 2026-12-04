"use client";

/**
 * The Gallery's stars: every chosen star as a chip. A lit star shapes the wall; a dimmed one is
 * kept but quiet. "Add a star" opens the Constellation (or its house of your own). Changing a
 * star re-lays the wall, so the visitor sees the effect at once.
 */

import { motion } from "motion/react";
import { findStar } from "@/content/constellation";
import { GALLERY_STARS } from "@/content/strings";
import { audio } from "@/lib/audio";
import { useArchive } from "@/store/archive";
import { Tooltip } from "@/components/chrome/Tooltip";

export function StarsBar({ interests, onChanged, onAdd }: { interests: { key: string; label: string }[]; onChanged: () => void; onAdd: (house?: "own") => void }) {
  const p = useArchive((s) => s.progress);
  const toggleDim = useArchive((s) => s.toggleStarDim);
  const dimmed = new Set(p.dimmedStars ?? []);
  const stars = p.constellation.map((id) => findStar(id, p.customStars)).filter((s): s is NonNullable<typeof s> => !!s);
  const allDim = stars.length > 0 && stars.every((s) => dimmed.has(s.id));
  const starSeeds = new Set(stars.flatMap((s) => s.seeds.map((t) => t.toLowerCase())));
  const extra = interests.filter((i) => !starSeeds.has(i.key)).slice(0, 5);

  return (
    <div className="mt-6 flex w-full max-w-4xl flex-col items-center gap-3">
      <div role="group" aria-label={GALLERY_STARS.label} className="flex flex-wrap items-center justify-center gap-2">
        {stars.map((s) => {
          const lit = !dimmed.has(s.id);
          return (
            <Tooltip key={s.id} text={s.name} hint={lit ? GALLERY_STARS.lit : GALLERY_STARS.dimmed}>
              <motion.button
                layout
                type="button"
                aria-pressed={lit}
                onClick={() => {
                  audio.play(lit ? "locked" : "candle");
                  toggleDim(s.id);
                  onChanged();
                }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 font-display text-[0.82rem] transition-[background-color,color,box-shadow,opacity] duration-500 ${
                  lit ? "bg-lantern/12 text-lantern ring-1 ring-lantern/40 shadow-[0_0_18px_-6px_rgba(230,181,102,0.6)]" : "bg-parchment/[0.03] text-parchment/40 ring-1 ring-parchment/10 hover:text-parchment/70"
                }`}
              >
                <span aria-hidden className={`text-[0.7rem] transition-transform duration-500 ${lit ? "scale-110" : "scale-90 opacity-60"}`}>
                  ✦
                </span>
                {s.name}
              </motion.button>
            </Tooltip>
          );
        })}
        <Tooltip text={GALLERY_STARS.add} hint={GALLERY_STARS.addHint}>
          <button type="button" onClick={() => onAdd()} className="group inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.85rem] text-parchment/60 ring-1 ring-dashed ring-parchment/25 transition-colors hover:text-lantern hover:ring-lantern/40">
            <span aria-hidden className="transition-transform duration-500 group-hover:rotate-90">+</span>
            {GALLERY_STARS.add}
          </button>
        </Tooltip>
      </div>
      {allDim && <p className="text-sm italic text-parchment/50">{GALLERY_STARS.noneLit}</p>}
      {extra.length > 0 && (
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.85rem] italic text-parchment/50">
          <span>{GALLERY_STARS.interests}</span>
          {extra.map((i, n) => (
            <span key={i.key} className="text-parchment/70">
              {i.label}
              {n < extra.length - 1 ? "," : ""}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
