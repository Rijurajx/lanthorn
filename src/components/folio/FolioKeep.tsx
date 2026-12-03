"use client";

/** On a Folio: Light a Candle and Place in a Cabinet, quietly, at the end of the page. */

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { audio } from "@/lib/audio";
import { folioKey } from "@/lib/ascent";
import { cardFromSummary, type FolioSummary } from "@/lib/wiki";
import { rankAtLeast } from "@/config/archive";
import { TENDING } from "@/content/strings";
import { useArchive, useRank } from "@/store/archive";
import { FlameMark } from "@/components/chrome/Icons";
import { CabinetPicker } from "@/components/gallery/CabinetPicker";
import { ScriptText } from "@/components/script/ScriptText";

export function FolioKeep({ summary }: { summary: FolioSummary }) {
  const reduce = useReducedMotion();
  const card = cardFromSummary(summary);
  const key = folioKey(summary.title);
  const lit = useArchive((s) => s.progress.candles.includes(key));
  const placed = useArchive((s) => s.progress.cabinets.some((c) => c.items.some((i) => i.key === key)));
  const toggleCandle = useArchive((s) => s.toggleCandle);
  const kindled = useArchive((s) => s.progress.kindled.includes(key));
  const sealedByKeeper = useArchive((s) => s.progress.sealed.includes(key));
  const toggleKindle = useArchive((s) => s.toggleKindle);
  const toggleSeal = useArchive((s) => s.toggleSeal);
  const keeper = rankAtLeast(useRank(), "keeper");
  const [open, setOpen] = useState(false);

  return (
    <>
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        aria-pressed={lit}
        onClick={() => toggleCandle(card) && audio.play("candle")}
        className={`folio-chip ${lit ? "folio-chip--on" : ""}`}
      >
        <motion.span animate={lit && !reduce ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.6 }} className={lit ? "text-lantern" : ""}>
          <FlameMark size={18} />
        </motion.span>
        {lit ? "A candle burns" : "Light a candle"}
      </button>
      <div className="relative">
        <button type="button" aria-pressed={placed} onClick={() => setOpen((v) => !v)} className={`folio-chip ${placed ? "folio-chip--on" : ""}`}>
          {placed ? "In a cabinet" : "Place in a cabinet"}
        </button>
        <CabinetPicker card={card} open={open} onClose={() => setOpen(false)} align="left" />
      </div>
    </div>
    {keeper && (
      <div className="mt-5 flex flex-col items-center gap-2">
        <ScriptText label="tending" tone="paper" className="text-[0.9rem] text-ink/70" />
        <div className="flex gap-3">
          <button type="button" aria-pressed={kindled} onClick={() => { toggleKindle(summary.title); audio.play("candle"); }} className={`folio-chip ${kindled ? "folio-chip--on" : ""}`}>
            <FlameMark size={16} /> {kindled ? TENDING.kindled : TENDING.kindle}
          </button>
          <button type="button" aria-pressed={sealedByKeeper} onClick={() => { toggleSeal(summary.title); audio.play("locked"); }} className={`folio-chip ${sealedByKeeper ? "folio-chip--on" : ""}`}>
            {sealedByKeeper ? TENDING.sealed : TENDING.seal}
          </button>
        </div>
        <p className="max-w-[44ch] text-center text-[0.82rem] italic text-ink/50">{TENDING.note}</p>
      </div>
    )}
    </>
  );
}
