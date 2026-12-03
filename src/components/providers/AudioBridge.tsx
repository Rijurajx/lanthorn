"use client";

/**
 * Keeps sound in step with memory: Hush, the ambient bed for the current rank,
 * and the breathing (bed lowers while reading, returns on movement).
 * The context is only created on the first gesture.
 */

import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { computeRank } from "@/lib/ascent";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "./ArchiveProvider";

export function AudioBridge() {
  const hush = useArchive((s) => s.settings.hush);
  const rank = useRank();
  const hydrated = useHydrated();

  useEffect(() => {
    audio.setMuted(hush);
  }, [hush]);

  useEffect(() => {
    if (!hydrated) return;
    const start = () => {
      audio.unlock();
      audio.setAmbient(computeRank(useArchive.getState().progress));
    };
    const onGesture = () => {
      start();
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    if (audio.unlocked) audio.setAmbient(rank);
    else {
      window.addEventListener("pointerdown", onGesture);
      window.addEventListener("keydown", onGesture);
    }
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [rank, hydrated]);

  // Breathing: still for 4 seconds while reading counts as reading.
  useEffect(() => {
    let timer = 0;
    const move = () => {
      audio.setDuck(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => audio.setDuck(true), 4000);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", move, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", move);
    };
  }, []);

  return null;
}
