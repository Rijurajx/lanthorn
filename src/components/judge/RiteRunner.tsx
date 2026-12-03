"use client";

/**
 * The Rite of Ascent (docs/04 section 3.12): a guided walk through all five ranks in about two
 * minutes. Each beat changes the rank on the Stair, moves through the Archive, and says one line.
 * It runs only in judge mode, on the Stair's temporary memory, and can pause or stop at any time.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { Rank } from "@/config/archive";
import { RITE } from "@/content/strings";
import { folioHref } from "@/lib/routes";
import { useArchive } from "@/store/archive";
import { useUI } from "@/store/ui";

interface Beat {
  /** Seconds from the start of the Rite. */
  at: number;
  step: number;
  rank?: Rank;
  go?: string;
  line: string;
  act?: () => void;
}

const ALCHEMY = "Alchemy";

const BEATS: Beat[] = [
  { at: 0, step: 0, rank: "wanderer", go: "/", line: RITE.wandererRoom },
  { at: 7, step: 0, go: folioHref("Voynich manuscript"), line: RITE.wandererFolio },
  { at: 15, step: 1, rank: "scribe", go: "/", line: RITE.scribeRoom },
  { at: 26, step: 1, go: "/study", line: RITE.scribeTrail },
  {
    at: 35,
    step: 2,
    rank: "acolyte",
    go: folioHref(ALCHEMY),
    line: RITE.acolyteFolio,
    // A Ribbon and a note in the margin, written to the Stair's temporary memory only.
    act: () =>
      window.setTimeout(() => {
        const st = useArchive.getState();
        if (!st.judge) return;
        if (!st.progress.ribbons.includes("alchemy")) st.toggleRibbon(ALCHEMY);
        st.setMarginalia(ALCHEMY, 0, "The patient art. Read this again, slowly.");
      }, 3500),
  },
  { at: 50, step: 2, go: folioHref("Mary the Jewess", { depth: 1, door: true }), line: RITE.acolyteGate },
  { at: 60, step: 3, rank: "warden", go: "/chart", line: RITE.wardenChart },
  { at: 76, step: 3, go: "/scrying?q=Atlantis", line: RITE.wardenScrying },
  { at: 90, step: 4, rank: "keeper", go: "/lamp", line: RITE.keeperRoom },
  { at: 120, step: 4, line: RITE.done },
];

const END_AT = 127;
const TICK_S = 0.25;

export function RiteRunner() {
  const rite = useUI((s) => s.rite);
  const stopRite = useUI((s) => s.stopRite);
  const setStep = useUI((s) => s.setRiteStep);
  const judge = useArchive((s) => !!s.judge);
  const router = useRouter();
  const clock = useRef(0);
  const next = useRef(0);
  const startedAt = useRef<number | null>(null);
  const [caption, setCaption] = useState<string | null>(null);

  // A Rite that leaves judge mode stops at once.
  useEffect(() => {
    if (rite && !judge) stopRite();
  }, [rite, judge, stopRite]);

  useEffect(() => {
    if (!rite) {
      startedAt.current = null;
      return;
    }
    // A new Rite begins from the first beat.
    if (startedAt.current !== rite.startedAt) {
      startedAt.current = rite.startedAt;
      clock.current = 0;
      next.current = 0;
    }
    if (rite.paused) return;
    const id = window.setInterval(() => {
      clock.current += TICK_S;
      while (next.current < BEATS.length && BEATS[next.current].at <= clock.current) {
        const b = BEATS[next.current++];
        if (b.rank) useArchive.getState().setJudgeRank(b.rank);
        if (b.go) router.push(b.go);
        b.act?.();
        setStep(b.step);
        setCaption(b.line);
      }
      if (clock.current >= END_AT) {
        stopRite();
        setCaption(null);
      }
    }, TICK_S * 1000);
    return () => window.clearInterval(id);
  }, [rite, router, setStep, stopRite]);

  const show = !!rite && !!caption;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={caption}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-16 z-[67] flex justify-center px-6 sm:top-6"
          initial={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.9, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <p className="max-w-[46ch] rounded-full bg-[#0e151b]/85 px-6 py-2.5 text-center text-[0.98rem] italic text-parchment/90 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.9)] ring-1 ring-lantern/20 backdrop-blur-[3px]">
            {caption}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
