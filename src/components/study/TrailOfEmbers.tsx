"use client";

/**
 * The Trail of Embers: the last Folios walked, newest first, as one thread of light.
 * Each step is an ember on a single line; the dot and the line share one fixed column, so they
 * always meet. The newest ember is warmest; older ones cool toward ash.
 */

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { folioHref } from "@/lib/routes";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export interface TrailStep {
  title: string;
  at: number;
  depth?: number;
}

function when(at: number): string {
  const mins = Math.round((Date.now() - at) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function TrailOfEmbers({ steps }: { steps: TrailStep[] }) {
  const reduce = useReducedMotion();
  return (
    <ol className="relative">
      {steps.map((t, i) => {
        const warmth = 1 - i / Math.max(steps.length, 1) * 0.7;
        const first = i === 0;
        const last = i === steps.length - 1;
        return (
          <motion.li
            key={t.title + t.at}
            className="group relative grid grid-cols-[28px_1fr] items-stretch"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i, duration: 0.5, ease: EASE }}
          >
            {/* the thread: one segment per step, centred in the 28px column, joined end to end */}
            <span aria-hidden className="relative flex justify-center">
              <span
                className="absolute left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-ember/60 to-ember/25"
                style={{ top: first ? "50%" : 0, bottom: last ? "50%" : 0 }}
              />
              <span
                className="relative z-10 my-auto grid h-3.5 w-3.5 place-items-center rounded-full ring-2 ring-[#0f161b] transition-transform duration-500 group-hover:scale-125"
                style={{
                  background: `radial-gradient(circle, rgba(230,181,102,${warmth}) 0%, rgba(201,119,46,${warmth * 0.9}) 55%, rgba(201,119,46,0.15) 100%)`,
                  boxShadow: first ? "0 0 12px 2px rgba(230,181,102,0.45)" : "none",
                }}
              />
            </span>
            <Link
              href={folioHref(t.title, { depth: t.depth })}
              className="flex min-h-11 items-baseline justify-between gap-4 rounded-[2px] py-2 pl-2 pr-3 text-parchment/80 transition-colors hover:bg-parchment/[0.04] hover:text-lantern"
            >
              <span className="truncate">{t.title}</span>
              <span className="shrink-0 text-[0.78rem] italic text-parchment/40">{when(t.at)}</span>
            </Link>
          </motion.li>
        );
      })}
    </ol>
  );
}
