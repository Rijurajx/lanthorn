"use client";

/**
 * The placard on the Threshold: a small parchment notice saying what this place is and where to
 * go first, with clear ways in. It can be folded to a single line and stays folded once folded.
 * The room itself (doors, book, chart, key) still works exactly as before.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PLACARD } from "@/content/strings";
import { useViewer } from "@/store/viewer";
import { useUI } from "@/store/ui";
import { useArchive } from "@/store/archive";

const KEY = "lanthorn.placard.folded";
const EASE = [0.22, 0.61, 0.36, 1] as const;

export function Placard() {
  const reduce = useReducedMotion();
  const reachActive = useUI((s) => s.reachActive);
  const judge = useArchive((s) => !!s.judge);
  const status = useViewer((s) => s.status);
  const openLamp = useViewer((s) => s.openLamp);
  const [folded, setFolded] = useState<boolean | null>(null);

  useEffect(() => {
    let v = false;
    try {
      v = localStorage.getItem(KEY) === "1";
    } catch {}
    const t = window.setTimeout(() => setFolded(v), 0);
    return () => window.clearTimeout(t);
  }, []);

  const fold = (v: boolean) => {
    setFolded(v);
    try {
      localStorage.setItem(KEY, v ? "1" : "0");
    } catch {}
  };

  if (folded === null || reachActive || judge) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[45] flex justify-center px-3 sm:bottom-auto sm:left-6 sm:right-auto sm:top-1/2 sm:block sm:-translate-y-1/2 sm:px-0">
      <AnimatePresence mode="wait" initial={false}>
        {folded ? (
          <motion.button
            key="folded"
            type="button"
            onClick={() => fold(false)}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0e151b]/85 px-4 text-[0.9rem] italic text-parchment/75 ring-1 ring-lantern/30 backdrop-blur-sm transition-colors hover:text-lantern"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.4 }}
          >
            <span aria-hidden>❧</span> {PLACARD.unfold}
          </motion.button>
        ) : (
          <motion.aside
            key="open"
            aria-labelledby="placard-title"
            className="paper pointer-events-auto relative w-full max-w-[24rem] rounded-[3px] px-5 pb-5 pt-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.95)] sm:w-[22rem]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, rotate: -1.2, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, rotate: -0.5, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(3px)" }}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
          >
            <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-ink/40" />
            <button type="button" onClick={() => fold(true)} aria-label={PLACARD.fold} className="absolute right-1.5 top-1.5 grid h-10 w-10 place-items-center rounded-full text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink">
              ×
            </button>
            <p className="font-caps text-[0.6rem] uppercase tracking-[0.2em] text-ink/55">{PLACARD.kicker}</p>
            <h2 id="placard-title" className="mt-1.5 pr-6 font-display text-[1.3rem] leading-tight">
              {PLACARD.title}
            </h2>
            <p className="mt-2 text-[0.95rem] leading-snug text-ink/75">{PLACARD.body}</p>

            <ol className="mt-4 space-y-2">
              {PLACARD.steps.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-display text-[0.8rem] text-rubric ring-1 ring-rubric/40">
                    {i + 1}
                  </span>
                  <span className="leading-snug">
                    <span className="block font-display text-[0.95rem]">{s.title}</span>
                    <span className="block text-[0.85rem] italic text-ink/60">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-col gap-2">
              <Link href="/chamber/veiled" className="ink-button text-center">
                {PLACARD.ctaChamber}
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/gallery" className="ink-button ink-button--quiet text-center">
                  {PLACARD.ctaGallery}
                </Link>
                <Link href="/lores/new" className="ink-button ink-button--quiet text-center">
                  {PLACARD.ctaLore}
                </Link>
              </div>
              {status === "signed" ? (
                <Link href="/study" className="min-h-10 py-2 text-center text-[0.9rem] italic text-ink/65 underline-offset-4 hover:underline">
                  {PLACARD.ctaStudy} →
                </Link>
              ) : (
                <button type="button" onClick={() => openLamp(true)} className="min-h-10 py-2 text-[0.9rem] italic text-rubric/85 underline-offset-4 hover:underline">
                  {PLACARD.ctaLamp} →
                </button>
              )}
            </div>
            <p className="mt-1 text-center text-[0.78rem] italic text-ink/45">{PLACARD.doorsHint}</p>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
