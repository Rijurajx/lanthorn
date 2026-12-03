"use client";

/**
 * The rank-up moment (docs/04 section 4): felt, never announced with a banner.
 * 1. Sound dips for about a second. 2. The lantern widens slowly (the Lantern layer animates reach,
 * this adds a swell). 3. Newly unlocked labels resolve on their own (ScriptText). 4. One line from
 * the Archive for about six seconds. 5. A warm breath passes over the edges of the screen.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { TIMING, type Rank } from "@/config/archive";
import { LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { lanternState } from "@/lib/lantern";
import { useArchive } from "@/store/archive";
import { useUI } from "@/store/ui";

export function RankUpMoment() {
  const pending = useArchive((s) => s.pendingRankUp);
  const consume = useArchive((s) => s.consumeRankUp);
  const reachActive = useUI((s) => s.reachActive);
  const breath = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!pending || reachActive) return;
    const rank: Rank = pending;
    consume();
    if (rank === "wanderer") return;
    // Timers live in a ref: consuming the moment re-runs this effect, and must not cancel it.
    timers.current.forEach((t) => window.clearTimeout(t));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    audio.dip(1.1);
    timers.current = [
      window.setTimeout(() => audio.play("rankUp", { force: true }), 500),
      window.setTimeout(() => useUI.getState().say(LINES.rankUp[rank], TIMING.rankUpLineSeconds), 1200),
    ];
    if (!reduce) {
      gsap
        .timeline()
        .to(lanternState, { swell: 1.28, duration: 1.1, ease: "power2.out" })
        .to(lanternState, { swell: 1, duration: 1.6, ease: "power2.inOut" });
      gsap.fromTo(breath.current, { opacity: 0 }, { opacity: 1, duration: 1.2, yoyo: true, repeat: 1, ease: "sine.inOut" });
    }
  }, [pending, reachActive, consume]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  return (
    <div
      ref={breath}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45] opacity-0"
      style={{ boxShadow: "inset 0 0 18vmax rgba(230,181,102,0.16)" }}
    />
  );
}
