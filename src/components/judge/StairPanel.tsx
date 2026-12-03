"use client";

/**
 * The Stair (judge mode, docs/04 section 3.12): five steps, one per rank. Choosing a step plays
 * the full rank-up moment. The Rite of Ascent walks all five in about two minutes.
 * Real progress is set aside while the key is in use and restored when it is returned.
 */

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { RANKS, RANK_LABEL, rankIndex, type Rank } from "@/config/archive";
import { STAIR, LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { KeyMark } from "@/components/chrome/Icons";
import { ScriptText } from "@/components/script/ScriptText";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function StairPanel() {
  const judge = useArchive((s) => s.judge);
  const setJudgeRank = useArchive((s) => s.setJudgeRank);
  const exitJudge = useArchive((s) => s.exitJudge);
  const rank = useRank();
  const rite = useUI((s) => s.rite);
  const startRite = useUI((s) => s.startRite);
  const stopRite = useUI((s) => s.stopRite);
  const pauseRite = useUI((s) => s.pauseRite);
  const reachActive = useUI((s) => s.reachActive);
  const say = useUI((s) => s.say);
  const pathname = usePathname();
  // Unfolded on the Threshold, where the key is found; folded elsewhere so the page stays readable.
  const [open, setOpen] = useState(() => pathname === "/");

  // Escape stops a running Rite. The key itself is returned only by its button.
  useEffect(() => {
    if (!judge) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useUI.getState().rite) stopRite();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [judge, stopRite]);

  if (!judge || reachActive) return null;

  const choose = (r: Rank) => {
    if (r === rank) return;
    stopRite();
    audio.play("key", { force: true });
    setJudgeRank(r);
    // Fold the Stair away so the judge sees the Archive at the new step, not the panel.
    setOpen(false);
  };

  return (
    <motion.aside
      aria-label="The Stair"
      className="fixed bottom-16 left-2 z-[66] sm:bottom-auto sm:left-4 sm:top-1/2 sm:-translate-y-1/2"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="open"
            className="w-[15.5rem] rounded-[3px] bg-[#0e151b]/92 p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-lantern/20 backdrop-blur-[3px]"
            initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-lantern">
                <KeyMark size={22} />
                <ScriptText label="stair" className="font-display text-[1.05rem] text-parchment" align="start" />
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={STAIR.collapse} className="grid h-9 w-9 place-items-center rounded-full text-parchment/45 transition hover:bg-parchment/5 hover:text-parchment">
                ‹
              </button>
            </div>
            <p className="mt-2 text-[0.85rem] italic leading-snug text-parchment/60">{STAIR.intro}</p>

            <ol className="mt-4 flex flex-col-reverse gap-1.5" aria-label="Ranks">
              {RANKS.map((r, i) => {
                const here = r === rank;
                const below = rankIndex(r) < rankIndex(rank);
                return (
                  <li key={r} style={{ paddingLeft: `${i * 0.7}rem` }}>
                    <button
                      type="button"
                      onClick={() => choose(r)}
                      aria-current={here ? "step" : undefined}
                      className={`group flex min-h-11 w-full items-center gap-3 rounded-[2px] px-3 text-left transition-all duration-500 ${
                        here ? "bg-lantern/15 text-lantern ring-1 ring-lantern/40" : below ? "bg-parchment/[0.05] text-parchment/75 hover:bg-parchment/[0.09]" : "bg-parchment/[0.03] text-parchment/55 hover:bg-parchment/[0.08] hover:text-parchment/85"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full transition-colors ${here ? "bg-lantern shadow-[0_0_8px_rgba(230,181,102,0.9)]" : below ? "bg-ember/70" : "bg-parchment/25"}`} />
                      <span className="font-display text-[0.98rem]">{RANK_LABEL[r]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 flex flex-col gap-2 border-t border-parchment/10 pt-3">
              {rite ? (
                <div className="flex gap-2">
                  <button type="button" className="flex-1 rounded-full py-2 text-sm text-parchment/80 ring-1 ring-parchment/20 transition hover:text-lantern" onClick={() => pauseRite(!rite.paused)}>
                    {rite.paused ? STAIR.resume : STAIR.pause}
                  </button>
                  <button type="button" className="flex-1 rounded-full py-2 text-sm text-parchment/60 ring-1 ring-parchment/10 transition hover:text-parchment" onClick={stopRite}>
                    {STAIR.stop}
                  </button>
                </div>
              ) : (
                <button type="button" className="lantern-button justify-center !min-h-10" onClick={startRite}>
                  <ScriptText label="rite" hint={false} forcePlain className="text-[0.82rem]" />
                </button>
              )}
              <button
                type="button"
                className="min-h-10 text-sm italic text-parchment/50 underline-offset-4 transition-colors hover:text-parchment hover:underline"
                onClick={() => {
                  stopRite();
                  exitJudge();
                  audio.play("key", { force: true });
                  say(STAIR.exitLine, 5);
                }}
              >
                {STAIR.exit}
              </button>
            </div>
            {rite && <RiteProgress step={rite.step} />}
          </motion.div>
        ) : (
          <motion.button
            key="closed"
            type="button"
            onClick={() => setOpen(true)}
            aria-label={STAIR.expand}
            className="grid h-11 w-11 place-items-center rounded-full bg-[#0e151b]/90 sm:h-12 sm:w-12 text-lantern shadow-[0_12px_30px_-10px_rgba(0,0,0,0.9)] ring-1 ring-lantern/30 transition hover:scale-105"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <KeyMark size={24} />
          </motion.button>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {LINES.rankUp[rank as Exclude<Rank, "wanderer">] ?? ""}
      </span>
    </motion.aside>
  );
}

function RiteProgress({ step }: { step: number }) {
  return (
    <div className="mt-3 flex gap-1" aria-hidden>
      {RANKS.map((r, i) => (
        <span key={r} className={`h-0.5 flex-1 rounded-full transition-colors duration-700 ${i <= step ? "bg-lantern/80" : "bg-parchment/15"}`} />
      ))}
    </div>
  );
}
