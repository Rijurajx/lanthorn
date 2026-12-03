"use client";

/**
 * Things you touch live on the table (docs/04 section 3.3):
 * an open book (Scrying), a rolled parchment (the Chart), a ribbon rack (from Acolyte),
 * and a small iron key among the papers (the Skeleton Key, glints every twenty seconds).
 */

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ScriptText } from "@/components/script/ScriptText";
import type { LabelKey } from "@/content/strings";
import { audio } from "@/lib/audio";

function TableThing({
  href,
  onClick,
  label,
  style,
  children,
  hint = true,
  ariaLabel,
  className = "",
}: {
  href?: string;
  onClick?: () => void;
  label?: LabelKey;
  style: CSSProperties;
  children: ReactNode;
  hint?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const inner = (
    <>
      <span className="block w-full transition-transform duration-700 ease-[var(--ease-weight)] group-hover:-translate-y-[0.35cqw] group-hover:rotate-[-1.5deg] group-active:translate-y-0 group-active:scale-[0.98]">
        {children}
      </span>
      {label && (
        <ScriptText
          label={label}
          tone="paper"
          hint={hint}
          className="mt-[0.3cqw] text-[clamp(0.72rem,1.05cqw,1rem)] text-ink [text-shadow:0_0_10px_rgba(232,221,196,0.9)] transition-colors duration-500 group-hover:text-rubric"
        />
      )}
    </>
  );
  const cls = `group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none ${className}`;
  if (href)
    return (
      <Link href={href} className={cls} style={style} aria-label={ariaLabel} onClick={() => audio.play("folio")}>
        {inner}
      </Link>
    );
  return (
    <button type="button" className={cls} style={style} onClick={onClick} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}

export function OpenBook({ style }: { style: CSSProperties }) {
  return (
    <TableThing href="/scrying" label="scrying" style={style} ariaLabel="Scrying: search the Archive">
      <svg viewBox="0 0 160 96" className="w-full overflow-visible drop-shadow-[0_6px_6px_rgba(46,36,24,0.45)]" aria-hidden>
        <g filter="url(#ink-rough)">
          <path d="M6 18 C40 6 66 10 80 22 C94 10 120 6 154 18 L150 86 C118 76 96 78 80 90 C64 78 42 76 10 86 Z" fill="#4a3526" />
          <path d="M12 14 C42 4 66 8 80 20 L80 84 C64 72 42 70 14 80 Z" fill="#efe4cc" />
          <path d="M148 14 C118 4 94 8 80 20 L80 84 C96 72 118 70 146 80 Z" fill="#e8ddc4" />
          <path d="M80 20 L80 84" stroke="#2e2418" strokeOpacity="0.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i} stroke="#2e2418" strokeOpacity={0.35} strokeWidth="1">
              <path d={`M22 ${26 + i * 7.5} C40 ${21 + i * 7.5} 58 ${22 + i * 7.5} 72 ${28 + i * 7.5}`} />
              <path d={`M88 ${28 + i * 7.5} C102 ${22 + i * 7.5} 120 ${21 + i * 7.5} ${138 - (i % 3) * 6} ${26 + i * 7.5}`} />
            </g>
          ))}
          <circle cx="40" cy="44" r="9" fill="none" stroke="#31408c" strokeOpacity="0.6" />
          <path d="M34 50 L46 38" stroke="#31408c" strokeOpacity="0.5" />
        </g>
      </svg>
    </TableThing>
  );
}

export function RolledChart({ style }: { style: CSSProperties }) {
  return (
    <TableThing href="/chart" label="chart" style={style} ariaLabel="The Chart: the map of the Archive">
      <svg viewBox="0 0 170 80" className="w-full overflow-visible drop-shadow-[0_6px_6px_rgba(46,36,24,0.45)]" aria-hidden>
        <g filter="url(#ink-rough)" transform="rotate(-8 85 40)">
          <path d="M20 22 L150 22 L150 52 L20 52 Z" fill="#dccfb0" />
          <path d="M40 30 l8 -6 l6 6 l8 -8 l8 8" stroke="#2e2418" strokeOpacity="0.45" fill="none" />
          <path d="M80 44 c10 -4 20 4 32 -2" stroke="#31408c" strokeOpacity="0.45" fill="none" />
          <ellipse cx="20" cy="37" rx="9" ry="16" fill="#cdbf9e" stroke="#2e2418" strokeOpacity="0.5" />
          <ellipse cx="20" cy="37" rx="3.5" ry="7" fill="#8f7d5c" />
          <ellipse cx="150" cy="37" rx="9" ry="16" fill="#e8ddc4" stroke="#2e2418" strokeOpacity="0.5" />
          <path d="M96 22 C100 34 100 42 96 52" stroke="#8e2f23" strokeWidth="3" fill="none" />
          <path d="M96 52 l-6 14 M96 52 l4 15" stroke="#8e2f23" strokeWidth="2" />
        </g>
      </svg>
    </TableThing>
  );
}

export function RibbonRack({ style, visible }: { style: CSSProperties; visible: boolean }) {
  return (
    <TableThing
      href="/ribbons"
      label="ribbonRack"
      style={style}
      ariaLabel="The Ribbon Rack: your marked Folios"
      className={`transition-[opacity,filter] duration-[1600ms] ${visible ? "opacity-100" : "pointer-events-none opacity-0 blur-sm"}`}
    >
      <svg viewBox="0 0 110 110" className="w-full overflow-visible drop-shadow-[0_6px_6px_rgba(46,36,24,0.45)]" aria-hidden>
        <g filter="url(#ink-rough)">
          <rect x="10" y="14" width="90" height="7" rx="2" fill="#4a3526" />
          <rect x="14" y="21" width="4" height="70" fill="#3a2b20" />
          <rect x="92" y="21" width="4" height="70" fill="#3a2b20" />
          {[["#8e2f23", 26, 64], ["#31408c", 40, 54], ["#c9772e", 54, 70], ["#3c5a5e", 68, 48], ["#6b5236", 80, 60]].map(([c, x, h]) => (
            <path key={String(x)} d={`M${x} 21 v${h} l4 -5 l4 5 v-${h}`} fill={String(c)} className="ribbon-sway" style={{ transformOrigin: `${Number(x) + 4}px 21px` }} />
          ))}
        </g>
      </svg>
    </TableThing>
  );
}

export function IronKey({ style, onOpen }: { style: CSSProperties; onOpen: () => void }) {
  return (
    <TableThing onClick={onOpen} style={style} ariaLabel="A small iron key" hint={false}>
      <span className="relative block">
        <svg viewBox="0 0 90 40" className="w-full overflow-visible drop-shadow-[0_3px_3px_rgba(46,36,24,0.55)]" aria-hidden>
          <g filter="url(#ink-rough)" transform="rotate(-14 45 20)">
            <circle cx="16" cy="20" r="10" fill="none" stroke="#2b2b2e" strokeWidth="4.5" />
            <circle cx="16" cy="20" r="10" fill="none" stroke="#5a5a60" strokeWidth="1" />
            <path d="M26 20 H82" stroke="#2b2b2e" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M70 20 V30 M78 20 V27" stroke="#2b2b2e" strokeWidth="4" />
          </g>
        </svg>
        <span className="key-glint pointer-events-none absolute left-[18%] top-[22%] h-3 w-3 rounded-full" />
      </span>
    </TableThing>
  );
}

export function KeepersLamp({ style }: { style: CSSProperties }) {
  return (
    <TableThing href="/lamp" label="keepersRoom" style={style} ariaLabel="The Keeper's Room">
      <span className="relative block">
        <span aria-hidden className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(230,181,102,0.45),transparent_65%)] opening-breath" />
        <svg viewBox="0 0 60 80" className="relative w-full overflow-visible drop-shadow-[0_4px_6px_rgba(46,36,24,0.5)]" aria-hidden>
          <g filter="url(#ink-rough)">
            <path d="M22 8 C22 3 38 3 38 8" fill="none" stroke="#2b2b2e" strokeWidth="2.5" />
            <path d="M16 12 H44 L41 18 H19 Z" fill="#3a2b20" />
            <path d="M19 18 C16 32 16 50 20 64 H40 C44 50 44 32 41 18 Z" fill="#f3d79a" fillOpacity="0.55" stroke="#3a2b20" strokeWidth="2" />
            <path d="M30 30 C36 38 37 45 33 50 C31 53 27 53 26 50 C24 46 27 41 30 30 Z" fill="#e6b566" />
            <path d="M14 64 H46 L43 72 H17 Z" fill="#3a2b20" />
          </g>
        </svg>
      </span>
    </TableThing>
  );
}
