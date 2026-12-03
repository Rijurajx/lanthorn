"use client";

/** The Ribbon Rack: the Folios the visitor marked, hanging from a wooden bar. */

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { RIBBONS } from "@/content/strings";
import { audio } from "@/lib/audio";
import { folioHref } from "@/lib/routes";
import { bundledSummary } from "@/lib/wiki";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";

const COLOURS = ["#8e2f23", "#31408c", "#c9772e", "#3c5a5e", "#6b5236"];
const EASE = [0.22, 0.61, 0.36, 1] as const;

export function RibbonRackView() {
  useLanternMode("read");
  const hydrated = useHydrated();
  const ribbons = useArchive((s) => s.progress.ribbons);
  const folios = useArchive((s) => s.progress.folios);
  const toggle = useArchive((s) => s.toggleRibbon);

  const items = ribbons.map((key) => {
    const f = folios[key];
    const title = f?.title ?? key;
    const s = bundledSummary(title);
    return { key, title: s?.title ?? title, display: s?.displayTitle ?? title, description: s?.description };
  });

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#2b2a26_0%,#141c21_40%,#0a0e13_85%)]" />
      <div className="relative mx-auto max-w-5xl">
        <header className="flex flex-col items-center text-center">
          <ScriptText label="ribbonRack" as="h1" className="font-display text-[clamp(1.8rem,5vw,2.8rem)] text-parchment" />
          <p className="mt-3 italic text-parchment/60">{RIBBONS.intro}</p>
        </header>

        {/* The bar the ribbons hang from */}
        <div aria-hidden className="relative mx-auto mt-10 h-3 max-w-4xl rounded-full bg-gradient-to-b from-[#5a4330] to-[#2e2418] shadow-[0_6px_12px_-4px_rgba(0,0,0,0.8)]" />

        {hydrated && items.length === 0 ? (
          <p className="mt-16 text-center italic text-parchment/60">{RIBBONS.empty}</p>
        ) : (
          <ul className="mx-auto -mt-1 grid max-w-4xl grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            <AnimatePresence>
              {items.map((it, i) => (
                <motion.li
                  key={it.key}
                  layout
                  className="ribbon-hang flex flex-col items-center"
                  style={{ ["--sway" as string]: `${6 + (i % 4)}s` }}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
                >
                  <span aria-hidden className="h-10 w-3 rounded-b-[1px]" style={{ background: COLOURS[i % COLOURS.length] }} />
                  <Link href={folioHref(it.title)} className="paper group block w-full rounded-[2px] px-4 py-4 text-center transition-transform duration-500 hover:-translate-y-1">
                    <span className="block text-[1.05rem] leading-snug text-ink group-hover:text-rubric">{it.display}</span>
                    {it.description && <span className="mt-1 line-clamp-2 block font-caps text-[0.6rem] uppercase tracking-[0.14em] text-ink/50">{it.description}</span>}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      audio.play("ribbon");
                      toggle(it.title);
                    }}
                    className="mt-2 min-h-10 text-sm italic text-parchment/45 transition-colors hover:text-parchment"
                  >
                    {RIBBONS.remove}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </main>
  );
}
