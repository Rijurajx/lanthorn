"use client";

/**
 * The Wander: a random Folio. Below Warden it keeps to the Chambers that are open to the visitor;
 * from Warden it may go anywhere in the Archive (docs/04 section 3.6).
 */

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { rankAtLeast } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER } from "@/content/chambers";
import { LINES } from "@/content/strings";
import { folioKey } from "@/lib/ascent";
import { folioHref } from "@/lib/routes";
import { bundledSummary, randomTitle } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";

export default function WanderPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const rank = useRank();
  const went = useRef(false);

  useEffect(() => {
    if (!hydrated || went.current) return;
    went.current = true;
    const go = async () => {
      if (rankAtLeast(rank, "warden")) {
        try {
          return router.replace(folioHref(await randomTitle(), { depth: 1 }));
        } catch {
          /* fall back to the Chambers */
        }
      }
      const open = rankAtLeast(rank, "scribe") ? CHAMBER_ORDER : (["veiled"] as const);
      const read = useArchive.getState().progress.folios;
      const pool = open.flatMap((id) => CHAMBERS[id].folios.map((f) => bundledSummary(f.title)?.title ?? f.title));
      const unread = pool.filter((t) => !read[folioKey(t)]?.read);
      const from = unread.length ? unread : pool;
      router.replace(folioHref(from[Math.floor(Math.random() * from.length)]));
    };
    void go();
  }, [hydrated, rank, router]);

  return (
    <main className="grid min-h-dvh place-items-center">
      <p className="italic text-parchment/60">{LINES.loadingFolio}</p>
    </main>
  );
}
