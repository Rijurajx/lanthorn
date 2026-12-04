"use client";

/**
 * The lantern layer. A fixed overlay that darkens everything except a warm circle
 * around the visitor's light. Follows pointer or finger with easing, follows keyboard focus,
 * flickers with a slow irregular rhythm (never a regular pulse), and widens with rank.
 */

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { LANTERN_REACH, DEPTH } from "@/config/archive";
import { lantern, lanternState } from "@/lib/lantern";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/components/providers/ArchiveProvider";

const FRAME_MS = 1000 / 45;

export function Lantern({ depth = 0 }: { depth?: number }) {
  const dark = useRef<HTMLDivElement>(null);
  const warm = useRef<HTMLDivElement>(null);
  const rank = useRank();
  const hydrated = useHydrated();
  const clearSight = useArchive((s) => s.settings.clearSight);
  const hung = useArchive((s) => s.settings.light === "hung");
  const reachActive = useUI((s) => s.reachActive);
  const mode = useSyncExternalStore(lantern.subscribe, () => lanternState.mode, () => "off" as const);

  // Rank reach widens slowly over about two seconds.
  useEffect(() => {
    if (!hydrated) return;
    const target = LANTERN_REACH[rank];
    if (lanternState.reach === 0.18 && target !== 0.18 && lanternState.r === 0) {
      lanternState.reach = target;
      return;
    }
    gsap.to(lanternState, { reach: target, duration: 2.2, ease: "power2.inOut" });
    lanternState.keeperGlow = rank === "keeper";
  }, [rank, hydrated]);

  useEffect(() => {
    lanternState.keeperGlow = rank === "keeper";
  }, [rank]);

  useEffect(() => {
    lanternState.clearSight = clearSight;
  }, [clearSight]);
  useEffect(() => {
    lanternState.hung = hung;
  }, [hung]);

  useEffect(() => {
    const target = Math.max(DEPTH.minimumFactor, 1 - depth * DEPTH.shrinkPerStep);
    gsap.to(lanternState, { depthFactor: target, duration: 1.4, ease: "power2.out" });
  }, [depth]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!lanternState.hasPointer) lantern.jumpTo(window.innerWidth / 2, window.innerHeight * 0.58);

    const onMove = (e: PointerEvent) => {
      lanternState.hasPointer = true;
      lantern.moveTo(e.clientX, e.clientY);
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Element | null;
      if (el && el instanceof HTMLElement && el.matches(":focus-visible")) lantern.moveToElement(el);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("focusin", onFocus);

    let raf = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = lanternState;
      const ease = 1 - Math.pow(0.0009, dt);
      s.x += (s.tx - s.x) * ease;
      s.y += (s.ty - s.y) * ease;
      const t = (now - start) / 1000;
      // Layered, incommensurate sines plus a tiny wobble: a flame, not a metronome.
      const flicker = reduce
        ? 1
        : 1 + 0.016 * Math.sin(t * 1.7) + 0.011 * Math.sin(t * 2.9 + 1.3) + 0.007 * Math.sin(t * 7.1 + 0.4) + 0.004 * Math.sin(t * 13.3);
      const maxDim = Math.max(window.innerWidth, window.innerHeight);
      const sight = s.clearSight ? 1.5 : 1;
      let r = s.reach * maxDim * s.depthFactor * s.swell * sight * flicker;
      if (s.mode === "read") r = Math.max(r, maxDim * 0.42);
      s.r = r;
      // A hung lantern lights the whole room evenly from above: no flashlight, only a soft vignette.
      const cx = s.hung ? window.innerWidth / 2 : s.x;
      const cy = s.hung ? window.innerHeight * 0.45 : s.y;
      if (s.hung) r = maxDim * 0.95 * flicker;
      const el = dark.current;
      const w = warm.current;
      if (!el || !w) return;
      const edge = s.hung ? 0.42 : s.mode === "read" ? 0.5 : s.clearSight ? 0.42 : s.keeperGlow ? 0.52 : 0.66;
      el.style.background = `radial-gradient(circle at ${cx}px ${cy}px, rgba(6,9,13,0) 0px, rgba(6,9,13,0) ${r * 0.32}px, rgba(6,9,13,${edge * 0.55}) ${r * 0.72}px, rgba(6,9,13,${edge}) ${r}px, rgba(6,9,13,${Math.min(0.94, edge + 0.08)}) ${r * 1.6}px)`;
      const warmth = (s.keeperGlow ? 0.13 : 0.075) * (0.92 + (flicker - 1) * 4);
      w.style.background = `radial-gradient(circle at ${cx}px ${cy}px, rgba(230,181,102,${warmth}) 0px, rgba(230,181,102,${warmth * 0.4}) ${r * 0.45}px, rgba(230,181,102,0) ${r * 0.9}px)`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("focusin", onFocus);
    };
  }, []);

  const hidden = reachActive || mode === "off";
  return (
    // Darkness arrives at once when a page lights the lantern (so the room never shows fully lit
    // for a moment and then dims, which reads as a flash). It still fades out gently.
    <div aria-hidden className={`pointer-events-none fixed inset-0 z-40 ${hidden ? "opacity-0 transition-opacity duration-1000" : "opacity-100"}`}>
      <div ref={warm} className="absolute inset-0 mix-blend-screen" />
      <div ref={dark} className="absolute inset-0" style={{ background: "rgba(6,9,13,0.62)" }} />
    </div>
  );
}

/** Set the lantern's behaviour for the current screen. */
export function useLanternMode(mode: Exclude<typeof lanternState.mode, "off">) {
  useEffect(() => {
    lantern.setMode(mode);
    return () => lantern.setMode("off");
  }, [mode]);
}
