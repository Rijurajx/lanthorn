"use client";

/**
 * The Chart, with every map the visitor can open: the Archive's own (its three Chambers as
 * regions), each Chamber up close, and one map for every lore they have written. The choice is
 * kept in the address (?map=), so a map can be linked and the back button works.
 */

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { CHART_MAPS } from "@/content/strings";
import { allLores } from "@/lib/lores";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { MoodGlyph } from "@/components/lore/MoodGlyph";
import { ChartView } from "./ChartView";
import { LoreChart } from "./LoreChart";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function ChartMaps() {
  const params = useSearchParams();
  const map = params.get("map");
  const hydrated = useHydrated();
  const p = useArchive((s) => s.progress);
  const lores = hydrated ? allLores(p) : [];
  const lore = map ? lores.find((l) => l.id === map) : undefined;
  const bar = <MapBar current={lore ? lore.id : null} lores={lores} />;
  if (!lore) return <ChartView bar={bar} />;
  return <LoreMap bar={bar} loreId={lore.id} />;
}

function LoreMap({ bar, loreId }: { bar: React.ReactNode; loreId: string }) {
  useLanternMode("read");
  const p = useArchive((s) => s.progress);
  const lore = allLores(p).find((l) => l.id === loreId)!;
  return (
    <main className="relative min-h-dvh px-2 pb-32 pt-24 sm:px-6 sm:pt-28">
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: `radial-gradient(ellipse at 50% 30%, ${lore.tint}33 0%, #121a1f 45%, #0a0e13 85%)` }} />
      <h1 className="sr-only">{`The Chart: ${lore.name}`}</h1>
      {bar}
      <div className="relative mx-auto max-w-6xl overflow-x-auto [touch-action:pan-x_pan-y_pinch-zoom]">
        <LoreChart key={lore.id} lore={lore} progress={p} />
      </div>
      <div className="mt-6 text-center">
        <Link href={lore.href} className="italic text-parchment/55 transition-colors hover:text-lantern">
          {lore.builtin ? lore.name : `← ${lore.name}`}
        </Link>
      </div>
    </main>
  );
}

function MapBar({ current, lores }: { current: string | null; lores: ReturnType<typeof allLores> }) {
  const router = useRouter();
  const pathname = usePathname();
  const pick = (id: string | null) => router.replace(id ? `${pathname}?map=${encodeURIComponent(id)}` : pathname, { scroll: false });
  const tabs = [{ id: null as string | null, name: CHART_MAPS.archive, hint: CHART_MAPS.archiveHint, mood: "stars" as const, tint: "#3c5a5e" }, ...lores.map((l) => ({ id: l.id as string | null, name: l.name, hint: l.builtin ? "" : l.about, mood: l.mood, tint: l.tint }))];
  return (
    <nav aria-label={CHART_MAPS.label} className="relative z-10 mx-auto mb-6 max-w-6xl">
      <div role="tablist" className="-mx-2 flex gap-1.5 overflow-x-auto px-2 py-1.5 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible">
        {tabs.map((t) => {
          const on = t.id === current;
          return (
            <button key={t.id ?? "archive"} type="button" role="tab" aria-selected={on} onClick={() => pick(t.id)} className={`relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.88rem] transition-colors duration-500 ${on ? "text-night" : "text-parchment/70 ring-1 ring-parchment/15 hover:text-parchment"}`}>
              {on && <motion.span layoutId="map-tab" className="absolute inset-0 rounded-full bg-lantern" transition={{ duration: 0.5, ease: EASE }} />}
              <span className="relative">
                <MoodGlyph mood={t.mood} size={16} />
              </span>
              <span className="relative whitespace-nowrap font-display">{t.name}</span>
            </button>
          );
        })}
        <Link href="/lores/new" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.85rem] italic text-parchment/50 ring-1 ring-dashed ring-parchment/20 transition-colors hover:text-lantern">
          + {CHART_MAPS.makeLore}
        </Link>
      </div>
    </nav>
  );
}
