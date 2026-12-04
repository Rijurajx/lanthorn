"use client";

/**
 * A visitor's lore, as a room: its name on a tinted banner, its Folios hung as parchment tags
 * revealed by the lantern, an ember on the ones already read. Its map and its editor are one
 * step away. Built like a Chamber, so it feels like part of the same Archive.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";
import { LORES } from "@/content/strings";
import { folioKey } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import { lantern, lanternState } from "@/lib/lantern";
import { fromLore, loreProgress } from "@/lib/lores";
import { hashString, seeded } from "@/lib/rng";
import { chartHref, folioHref, loreEditHref } from "@/lib/routes";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { EmberMark } from "@/components/chrome/Icons";
import { MoodGlyph } from "./MoodGlyph";

export function LoreWall({ id }: { id: string }) {
  useLanternMode("explore");
  const hydrated = useHydrated();
  const reduce = useReducedMotion();
  const router = useRouter();
  const p = useArchive((s) => s.progress);
  const raw = (p.lores ?? []).find((l) => l.id === id);
  const lore = raw ? fromLore(raw) : null;
  const tags = useRef<(HTMLAnchorElement | null)[]>([]);
  const wall = useRef<HTMLDivElement>(null);

  const placement = useMemo(() => {
    const r = seeded(hashString(id));
    return (lore?.folios ?? []).map(() => ({ rot: (r() - 0.5) * 7, string: `${1.2 + r() * 2.6}rem`, sway: 5 + r() * 4 }));
  }, [id, lore?.folios]);

  useEffect(() => {
    let raf = 0;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      tags.current.forEach((el) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        let lit = lantern.illumination(b.left + b.width / 2, b.top + b.height / 2);
        if ((coarse && !lanternState.hasPointer) || lanternState.hung) lit = Math.max(lit, 0.8);
        el.style.setProperty("--lit", lit.toFixed(3));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!wall.current || reduce || !lore) return;
    gsap.fromTo(tags.current.filter(Boolean), { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: { each: 0.05, from: "random" }, delay: 0.25, clearProps: "transform,opacity" });
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, !!lore]);

  if (!hydrated) return <main className="min-h-dvh" />;
  if (!lore) {
    return (
      <main className="relative grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="mx-auto max-w-[40ch] italic text-parchment/70">{LORES.missing}</p>
          <Link href="/lores" className="lantern-button mt-8 inline-flex">
            {LORES.back}
          </Link>
        </div>
      </main>
    );
  }
  const { read, total } = loreProgress(lore, p);

  return (
    <main className="relative min-h-dvh overflow-x-hidden pb-28" style={{ ["--tint" as string]: lore.tint }}>
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 0%, ${lore.tint}66 0%, #10181d 42%, #0a0e13 85%)` }} />
        <div className="stone-texture absolute inset-0 opacity-40" />
      </div>

      <div ref={wall} className="relative">
        <header className="relative flex flex-col items-center px-4 pb-4 pt-24 text-center sm:pt-28">
          <div className="text-parchment/70" aria-hidden>
            <MoodGlyph mood={lore.mood} size={44} />
          </div>
          <p className="mt-2 font-caps text-[0.66rem] uppercase tracking-[0.22em] text-parchment/45">{LORES.index.text}</p>
          <h1 className="mt-2 max-w-[22ch] font-display text-[clamp(1.7rem,5vw,3rem)] leading-tight text-parchment drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">{lore.name}</h1>
          {lore.about && <p className="mt-3 max-w-[48ch] text-[1.05rem] italic text-parchment/70">{lore.about}</p>}
          <p className="mt-3 text-sm italic text-parchment/50">{LORES.read(read, total)}</p>
          <nav className="mt-5 flex flex-wrap items-center justify-center gap-2" aria-label={lore.name}>
            <Link href={chartHref(lore.id)} className="lantern-button !min-h-11">
              {LORES.openMap}
            </Link>
            <Link href={loreEditHref(lore.id)} className="inline-flex min-h-11 items-center rounded-full px-4 text-parchment/65 ring-1 ring-parchment/20 transition-colors hover:text-lantern hover:ring-lantern/40">
              {LORES.edit}
            </Link>
            <Link href="/lores" className="inline-flex min-h-11 items-center px-3 italic text-parchment/50 transition-colors hover:text-parchment">
              ← {LORES.back}
            </Link>
          </nav>
        </header>

        <ul className="chamber-wall relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-y-10 px-6 pt-8 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14 xl:grid-cols-5" aria-label={`${lore.name}: ${LORES.folioCount(total)}`}>
          {lore.folios.map((f, i) => {
            const pl = placement[i];
            const isRead = !!p.folios[folioKey(f.title)]?.read;
            const href = folioHref(f.title, { depth: 1, via: "gallery" });
            return (
              <li key={f.title} className="relative flex justify-center">
                <span aria-hidden className="absolute left-1/2 top-[-0.4rem] h-2 w-2 -translate-x-1/2 rounded-full bg-[#2b2b2e] shadow-[0_1px_0_rgba(255,255,255,0.15)]" />
                <span aria-hidden className="absolute left-1/2 top-0 w-px -translate-x-1/2 bg-parchment/25" style={{ height: pl?.string }} />
                <Link
                  ref={(el) => void (tags.current[i] = el)}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    audio.play("folio");
                    if (reduce) return router.push(href);
                    gsap.to(e.currentTarget, { scale: 1.1, rotate: 0, y: -8, duration: 0.4, ease: "power2.out", onComplete: () => router.push(href) });
                  }}
                  className="chamber-tag paper group relative block w-full max-w-[15rem] rounded-[2px] px-5 pb-4 pt-5 text-center outline-none"
                  style={{ marginTop: pl?.string, rotate: `${pl?.rot ?? 0}deg`, ["--sway" as string]: `${pl?.sway ?? 6}s` }}
                >
                  <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-ink/40" />
                  <span className="block text-[1.15rem] leading-tight text-ink">{f.title}</span>
                  {f.line && <span className="mt-1.5 line-clamp-2 block font-caps text-[0.6rem] uppercase tracking-[0.13em] text-ink/55">{f.line.slice(0, 70)}</span>}
                  {isRead && (
                    <span className="absolute bottom-2 right-2.5" title="You have read this">
                      <EmberMark size={10} />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
