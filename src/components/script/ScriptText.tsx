"use client";

/**
 * A label in the Archive's own writing (docs/04 section 10).
 * - Renders the script until the visitor's rank reaches the label's tier, then plain letters.
 * - The resolve plays an ink-settling effect, only when the label is on screen.
 * - The plain text is always present for screen readers. The visual layers are decorative.
 * - A quiet plain hint sits beneath while the label is unresolved.
 */

import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from "react";
import { rankAtLeast } from "@/config/archive";
import { LABELS, type Label, type LabelKey } from "@/content/strings";
import { toScript } from "@/lib/script";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";

type Phase = "script" | "settling" | "plain";

interface Props {
  label: LabelKey;
  as?: ElementType;
  className?: string;
  /** Show the plain hint beneath while unresolved. */
  hint?: boolean;
  /** Visual tone: script colour on dark surfaces or on parchment. */
  tone?: "dark" | "paper";
  align?: "start" | "center" | "end";
  /** Force plain (used where usability needs it, for example form controls). */
  forcePlain?: boolean;
  /** Allow the label to wrap onto two lines (long Chamber names on phones). */
  wrap?: boolean;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ScriptText({
  label,
  as: Tag = "span",
  className = "",
  hint = true,
  tone = "dark",
  align = "center",
  forcePlain = false,
  wrap = false,
}: Props) {
  const def: Label = LABELS[label];
  const rank = useRank();
  const hydrated = useHydrated();
  const clearSight = useArchive((s) => s.settings.clearSight);
  const resolved = forcePlain || clearSight || (hydrated && rankAtLeast(rank, def.tier));

  const ref = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>(resolved ? "plain" : "script");
  const [visible, setVisible] = useState(false);
  const pending = useRef(false);
  const first = useRef(true);

  // Track visibility so a resolve only plays when the visitor can see it.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      setPhase(resolved ? "plain" : "script");
      return;
    }
    if (!resolved) {
      pending.current = false;
      setPhase("script");
      return;
    }
    if (clearSight || forcePlain) {
      setPhase("plain");
      return;
    }
    pending.current = true;
  }, [resolved, clearSight, forcePlain]);

  useEffect(() => {
    if (!pending.current || !visible) return;
    pending.current = false;
    setPhase("settling");
    const t = window.setTimeout(() => setPhase("plain"), 1150);
    return () => window.clearTimeout(t);
  }, [visible, resolved]);

  // Before hydration, render the script form so server and client markup agree.
  const showScript = phase === "script" || phase === "settling";
  const showPlain = phase === "plain" || phase === "settling";
  const showHint = hint && !!def.hint && phase === "script";
  const items = align === "start" ? "items-start" : align === "end" ? "items-end" : "items-center";
  const scriptColor = tone === "paper" ? "text-ink-blue" : "text-glow-blue";
  const ws = wrap ? "whitespace-normal text-center [text-wrap:balance]" : "whitespace-nowrap";

  return (
    <Tag ref={ref} className={`inline-flex flex-col ${items} ${className}`} data-phase={phase}>
      <span className="sr-only">{def.text}</span>
      <span aria-hidden className="grid">
        {showScript && (
          <span
            className={`script-layer font-script col-start-1 row-start-1 ${ws} tracking-[0.06em] ${scriptColor} ${
              phase === "settling" ? "ink-out" : ""
            }`}
          >
            {toScript(def.text)}
          </span>
        )}
        {showPlain && (
          <span
            className={`plain-layer col-start-1 row-start-1 ${ws} ${phase === "settling" ? "ink-in" : ""}`}
          >
            {def.text}
          </span>
        )}
      </span>
      {def.hint && hint && (
        <span
          aria-hidden
          className={`hint grid transition-[grid-template-rows,opacity] duration-700 ease-out ${
            showHint ? "grid-rows-[1fr] opacity-55" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <span className={`overflow-hidden ${ws}`}>{def.hint}</span>
        </span>
      )}
    </Tag>
  );
}
