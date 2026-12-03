"use client";

/**
 * A small parchment slip that names a quiet action: the in-world name, and the plain hint
 * beneath. Appears after a short pause on hover, at once on keyboard focus, and briefly after a
 * tap on touch screens. The button keeps its own aria-label; the slip is for sighted visitors.
 */

import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type ReactElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type Side = "top" | "bottom";

export function Tooltip({ text, hint, side = "top", children }: { text: string; hint?: string; side?: Side; children: ReactElement }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const reduce = useReducedMotion();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = (delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  const child = isValidElement<React.HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, { "aria-describedby": open ? id : undefined })
    : children;

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && show(380)}
      onPointerLeave={hide}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") return;
        setOpen(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(false), 1600);
      }}
      onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && show(0)}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {child}
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            className={`pointer-events-none absolute left-1/2 z-30 w-max max-w-[13rem] -translate-x-1/2 rounded-[2px] bg-parchment px-3 py-1.5 text-center shadow-[0_10px_24px_-10px_rgba(0,0,0,0.85)] ring-1 ring-ink/15 ${side === "top" ? "bottom-full mb-2" : "top-full mt-2"}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: side === "top" ? 4 : -4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <span className="block font-display text-[0.82rem] leading-tight text-ink">{text}</span>
            {hint && <span className="mt-0.5 block font-caps text-[0.56rem] uppercase tracking-[0.15em] text-ink/55">{hint}</span>}
            <span aria-hidden className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-parchment ${side === "top" ? "-bottom-1 shadow-[1px_1px_0_rgba(46,36,24,0.12)]" : "-top-1 shadow-[-1px_-1px_0_rgba(46,36,24,0.12)]"}`} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
