"use client";

/** The Lores: the Archive's three Chambers and every lore the visitor has written, side by side. */

import Link from "next/link";
import { motion } from "motion/react";
import { LORES } from "@/content/strings";
import { archiveLores, ownLores } from "@/lib/lores";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { LoreCard } from "./LoreCard";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function LoresIndex() {
  useLanternMode("read");
  const hydrated = useHydrated();
  const p = useArchive((s) => s.progress);
  if (!hydrated) return <main className="min-h-dvh" />;
  const mine = ownLores(p);
  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#2a2a33_0%,#131b20_42%,#0a0e13_85%)]" />
      <div className="relative mx-auto max-w-6xl">
        <motion.header className="flex flex-col items-center text-center" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, ease: EASE }}>
          <h1 className="font-display text-[clamp(1.8rem,5vw,3rem)] text-parchment">{LORES.index.text}</h1>
          <p className="font-caps text-[0.62rem] uppercase tracking-[0.18em] text-parchment/45">{LORES.index.hint}</p>
          <p className="mt-4 max-w-[56ch] text-[1.05rem] italic text-parchment/65">{LORES.intro}</p>
          <Link href="/lores/new" className="lantern-button mt-6">
            {LORES.write}
          </Link>
        </motion.header>

        <section className="mt-14">
          <h2 className="mb-5 font-display text-xl text-parchment/85">{LORES.yourLores}</h2>
          {mine.length === 0 ? (
            <p className="italic text-parchment/55">{LORES.none}</p>
          ) : (
            <ul className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
              {mine.map((l, i) => (
                <LoreCard key={l.id} lore={l} progress={p} index={i} />
              ))}
            </ul>
          )}
        </section>

        <section className="mt-14">
          <h2 className="mb-5 font-display text-xl text-parchment/85">{LORES.archiveLores}</h2>
          <ul className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
            {archiveLores().map((l, i) => (
              <LoreCard key={l.id} lore={l} progress={p} index={i} />
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
