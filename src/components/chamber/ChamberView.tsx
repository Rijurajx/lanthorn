"use client";

/**
 * A Chamber (docs/04 section 3.4): a dark wall hung with ten parchment tags.
 * The lantern reveals the tags near it, so the visitor explores by moving, not by reading a list.
 * Hover or focus shows a one-line teaser. Read Folios carry a tiny ember mark.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { rankAtLeast } from "@/config/archive";
import { CHAMBERS, type ChamberId } from "@/content/chambers";
import { LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { folioKey } from "@/lib/ascent";
import { lantern, lanternState } from "@/lib/lantern";
import { seeded } from "@/lib/rng";
import { folioHref } from "@/lib/routes";
import { bundledSummary } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { EmberMark, FlameMark, SealMark } from "@/components/chrome/Icons";
import { ChamberBanner } from "./ChamberBanner";

export function ChamberView({ id }: { id: ChamberId }) {
  useLanternMode("explore");
  const chamber = CHAMBERS[id];
  const hydrated = useHydrated();
  const rank = useRank();
  const enterChamber = useArchive((s) => s.enterChamber);
  const folios = useArchive((s) => s.progress.folios);
  const kindled = useArchive((s) => s.progress.kindled);
  const reduce = useReducedMotion();
  const router = useRouter();
  const wall = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLElement | null)[]>([]);
  const [hover, setHover] = useState<number | null>(null);

  const open = id === "veiled" || rankAtLeast(rank, "scribe");

  useEffect(() => {
    if (hydrated && open) enterChamber(id);
  }, [hydrated, open, id, enterChamber]);

  // Each tag hangs at a loose, stable angle.
  const placement = useMemo(() => {
    const r = seeded(id.length * 97 + 13);
    return chamber.folios.map((_, i) => ({
      rot: (r() - 0.5) * 7,
      dx: (r() - 0.5) * 3.2,
      dy: (r() - 0.5) * 2.6,
      string: 18 + r() * 26,
      sway: 5 + r() * 4,
      row: Math.floor(i / 5),
    }));
  }, [chamber.folios, id]);

  // The lantern reveals: brightness per tag follows the light every frame.
  useEffect(() => {
    let raf = 0;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      tagRefs.current.forEach((el) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        let lit = lantern.illumination(b.left + b.width / 2, b.top + b.height / 2);
        if (coarse && !lanternState.hasPointer) lit = Math.max(lit, 0.75);
        el.style.setProperty("--lit", lit.toFixed(3));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Stepping forward into the room.
  useEffect(() => {
    if (!wall.current || reduce) return;
    gsap.fromTo(
      wall.current,
      { scale: 0.9, opacity: 0, filter: "blur(6px)" },
      { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.3, ease: "power2.out", clearProps: "filter,transform" },
    );
    gsap.fromTo(
      tagRefs.current.filter(Boolean),
      { y: -24, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: { each: 0.06, from: "random" }, delay: 0.4, clearProps: "transform,opacity" },
    );
  }, [reduce, open]);

  const go = (title: string, el: HTMLElement | null) => {
    audio.play("folio");
    if (!el || reduce) return router.push(folioHref(title));
    gsap.to(el, {
      scale: 1.12,
      rotate: 0,
      y: -10,
      duration: 0.45,
      ease: "power2.out",
      onComplete: () => router.push(folioHref(title)),
    });
  };

  if (hydrated && !open) {
    return (
      <main className="relative grid min-h-dvh place-items-center px-6">
        <div className="relative z-10 text-center">
          <div className="mx-auto mb-5 w-fit text-stone-teal">
            <SealMark size={52} />
          </div>
          <ScriptText label={chamber.label} as="h1" className="font-display text-3xl text-parchment/70" />
          <p className="mt-3 text-[0.95rem] italic text-parchment/50">{chamber.theme}</p>
          <p className="mt-6 italic text-parchment/75">{LINES.lockedChamber}</p>
          <p className="mx-auto mt-2 max-w-[44ch] text-[0.95rem] text-parchment/60">{LINES.lockedChamberHow}</p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Link href="/chamber/veiled" className="lantern-button">
              {LINES.lockedChamberGo}
            </Link>
            <Link href="/" className="min-h-11 py-2 text-parchment/55 underline-offset-4 transition-colors hover:text-lantern hover:underline">
              {LINES.turnBack}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh overflow-x-hidden pb-24" style={{ ["--tint" as string]: chamber.tint }}>
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 0%, ${chamber.tint}55 0%, #10181d 40%, #0a0e13 85%)` }} />
        <div className="stone-texture absolute inset-0 opacity-40" />
      </div>

      <div ref={wall} className="relative">
        <header className="relative h-[34vh] min-h-[200px] w-full sm:h-[38vh]">
          <ChamberBanner id={id} tint={chamber.tint} />
          <div className="absolute inset-x-0 bottom-3 flex flex-col items-center px-4 text-center sm:bottom-6">
            <ScriptText label={chamber.label} as="h1" wrap className="font-display text-[clamp(1.6rem,5vw,3.2rem)] text-parchment drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]" />
          </div>
        </header>

        <ul
          className="chamber-wall relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-y-10 px-6 pt-10 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-16"
          aria-label={`${chamber.theme}: ten Folios`}
        >
          {chamber.folios.map((f, i) => {
            const p = placement[i];
            const s = bundledSummary(f.title);
            const record = folios[folioKey(s?.title ?? f.title)];
            const read = !!record?.read;
            const isKindled = kindled.includes(folioKey(s?.title ?? f.title));
            return (
              <li
                key={f.title}
                className="relative flex justify-center"
                style={{ translate: `${p.dx}vw ${p.dy}vh` }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover((h) => (h === i ? null : h))}
              >
                <span aria-hidden className="absolute left-1/2 top-[-0.4rem] h-2 w-2 -translate-x-1/2 rounded-full bg-[#2b2b2e] shadow-[0_1px_0_rgba(255,255,255,0.15)]" />
                <span aria-hidden className="absolute left-1/2 top-0 w-px -translate-x-1/2 bg-parchment/25" style={{ height: p.string }} />
                <Link
                  ref={(el) => void (tagRefs.current[i] = el)}
                  href={folioHref(s?.title ?? f.title)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(s?.title ?? f.title, e.currentTarget);
                  }}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover((h) => (h === i ? null : h))}
                  className="chamber-tag paper group relative block w-full max-w-[15rem] rounded-[2px] px-5 pb-4 pt-5 text-center outline-none"
                  style={{ marginTop: p.string, rotate: `${p.rot}deg`, ["--sway" as string]: `${p.sway}s` }}
                  aria-describedby={`teaser-${i}`}
                >
                  <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-ink/40" />
                  <span className="block text-[1.18rem] leading-tight text-ink">{s?.displayTitle ?? f.title}</span>
                  <span className="mt-1.5 block font-caps text-[0.62rem] uppercase tracking-[0.14em] text-ink/50">
                    {s?.description?.slice(0, 48) ?? chamber.theme}
                  </span>
                  {read && (
                    <span className="absolute bottom-2 right-2.5" title="You have read this">
                      <EmberMark size={10} />
                    </span>
                  )}
                  {isKindled && (
                    <span className="absolute -top-2 right-2 text-lantern" title="Kindled by a Keeper">
                      <FlameMark size={20} />
                    </span>
                  )}
                </Link>
                <AnimatePresence>
                  {hover === i && (
                    <motion.p
                      id={`teaser-${i}`}
                      role="tooltip"
                      className="pointer-events-none absolute left-1/2 top-full z-20 mt-3 w-[16rem] -translate-x-1/2 text-center text-[0.95rem] italic leading-snug text-parchment/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.95)]"
                      initial={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -2, filter: "blur(3px)" }}
                      transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
                    >
                      {f.teaser}
                    </motion.p>
                  )}
                </AnimatePresence>
                {hover !== i && (
                  <span id={`teaser-${i}`} className="sr-only">
                    {f.teaser}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
