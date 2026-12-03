"use client";

/**
 * Candlelight: counts active seconds only while the visitor is engaged and the tab is visible.
 * Pauses after TIMING.idlePauseSeconds without input (docs/04 section 4).
 * Calls onTick with whole seconds, batched every few seconds to keep writes cheap.
 */

import { useEffect, useRef } from "react";
import { TIMING } from "@/config/archive";

const EVENTS = ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart", "selectionchange"] as const;
const FLUSH_EVERY = 5;

export function useActiveTime(enabled: boolean, onTick: (seconds: number) => void) {
  const cb = useRef(onTick);
  useEffect(() => {
    cb.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!enabled) return;
    let lastInput = Date.now();
    let buffered = 0;
    const mark = () => {
      lastInput = Date.now();
    };
    EVENTS.forEach((e) =>
      (e === "selectionchange" ? document : window).addEventListener(e, mark, { passive: true }),
    );

    const flush = () => {
      if (buffered > 0) {
        cb.current(buffered);
        buffered = 0;
      }
    };

    const id = window.setInterval(() => {
      const visible = document.visibilityState === "visible";
      const engaged = Date.now() - lastInput < TIMING.idlePauseSeconds * 1000;
      if (visible && engaged) {
        buffered += 1;
        if (buffered >= FLUSH_EVERY) flush();
      }
    }, 1000);

    const onHide = () => {
      if (document.visibilityState !== "visible") flush();
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      window.clearInterval(id);
      flush();
      EVENTS.forEach((e) => (e === "selectionchange" ? document : window).removeEventListener(e, mark));
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [enabled]);
}
