/**
 * Engraved banner for each Chamber, drawn in code in one consistent hatched treatment:
 * a mountain range for the Veiled Chamber, a wooded coast for the Hall of Echoes,
 * dry plains and ruins for the Chamber of Dust.
 */

import { useMemo } from "react";
import type { ChamberId } from "@/content/chambers";
import { seeded } from "@/lib/rng";

const W = 1200;
const H = 240;

export function ChamberBanner({ id, tint }: { id: ChamberId; tint: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`banner-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1118" />
          <stop offset="1" stopColor={tint} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="banner-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.15" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.85" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`banner-mask-${id}`}>
          <rect width={W} height={H} fill="url(#banner-fade)" />
        </mask>
      </defs>
      <g mask={`url(#banner-mask-${id})`}>
        <rect width={W} height={H} fill={`url(#banner-sky-${id})`} />
        {id === "veiled" && <Mountains />}
        {id === "echoes" && <Coast />}
        {id === "dust" && <Ruins />}
        <rect width={W} height={H} fill="url(#hatch-fine)" className="text-[#0c1118]" opacity="0.35" />
      </g>
    </svg>
  );
}

function Mountains() {
  const ranges = useMemo(() => {
    const r = seeded(11);
    return [0, 1, 2].map((layer) => {
      const base = 150 + layer * 32;
      let d = `M -10 ${H}`;
      let x = -10;
      while (x < W + 20) {
        const peak = base - (50 + r() * (90 - layer * 20));
        d += ` L ${x + 30 + r() * 30} ${peak} L ${x + 70 + r() * 40} ${base - r() * 20}`;
        x += 80 + r() * 60;
      }
      d += ` L ${W + 10} ${H} Z`;
      return { d, layer };
    });
  }, []);
  return (
    <g filter="url(#ink-rough)">
      {/* an alchemical sigil in the sky */}
      <g transform="translate(600 70)" fill="none" stroke="#9db2e0" strokeOpacity="0.35" strokeWidth="1.2">
        <circle r="34" />
        <path d="M0 -34 L29.4 17 L-29.4 17 Z" />
        <circle r="12" />
        <path d="M0 -50 V50 M-50 0 H50" strokeOpacity="0.18" />
      </g>
      {ranges.map(({ d, layer }) => (
        <g key={layer}>
          <path d={d} fill={["#2a2f45", "#1f2436", "#141824"][layer]} />
          <path d={d} fill="url(#hatch)" className="text-[#0c1118]" opacity={0.5 - layer * 0.1} />
        </g>
      ))}
    </g>
  );
}

function Coast() {
  const trees = useMemo(() => {
    const r = seeded(23);
    return Array.from({ length: 70 }, (_, i) => ({
      x: (i / 70) * W + r() * 14,
      h: 26 + r() * 34,
      y: 150 + r() * 14,
    }));
  }, []);
  return (
    <g filter="url(#ink-rough)">
      <path d={`M -10 140 C 200 120 380 150 600 132 C 820 116 1000 146 ${W + 10} 128 L ${W + 10} ${H} L -10 ${H} Z`} fill="#1b2a30" />
      {trees.map((t, i) => (
        <path key={i} d={`M ${t.x} ${t.y} l -9 0 l 9 -${t.h} l 9 ${t.h} z`} fill="#121d22" stroke="#3c5a5e" strokeOpacity="0.4" strokeWidth="0.6" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M -10 ${192 + i * 12} ${Array.from({ length: 30 }, (_, k) => `q 20 ${k % 2 ? 6 : -6} 42 0`).join(" ")}`}
          fill="none"
          stroke="#9db2e0"
          strokeOpacity={0.22 - i * 0.04}
          strokeWidth="1"
        />
      ))}
      {/* a serpent's back breaking the water */}
      <path d="M 820 200 c 14 -24 28 -24 42 0 M 880 202 c 12 -18 24 -18 36 0 M 932 204 c 8 -12 16 -12 24 0" fill="none" stroke="#3c5a5e" strokeWidth="3" />
    </g>
  );
}

function Ruins() {
  const columns = useMemo(() => {
    const r = seeded(37);
    return Array.from({ length: 14 }, (_, i) => ({
      x: 120 + i * 72 + r() * 20,
      h: 40 + r() * 90,
      broken: r() < 0.5,
    }));
  }, []);
  return (
    <g filter="url(#ink-rough)">
      <circle cx="930" cy="80" r="44" fill="#c9772e" opacity="0.18" />
      <circle cx="930" cy="80" r="26" fill="#e6b566" opacity="0.18" />
      <path d={`M -10 196 C 300 184 700 200 ${W + 10} 188 L ${W + 10} ${H} L -10 ${H} Z`} fill="#2a2016" />
      {columns.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={196 - c.h} width="18" height={c.h} fill="#3a2d20" />
          <rect x={c.x} y={196 - c.h} width="18" height={c.h} fill="url(#hatch)" className="text-[#120d09]" opacity="0.55" />
          {c.broken ? (
            <path d={`M ${c.x - 2} ${196 - c.h} l 8 -8 l 6 6 l 8 -4 l 0 6 z`} fill="#3a2d20" />
          ) : (
            <rect x={c.x - 5} y={196 - c.h - 6} width="28" height="6" fill="#4a3a28" />
          )}
        </g>
      ))}
      <path d="M 520 196 V 120 A 60 60 0 0 1 640 120 V 196 h -16 V 124 A 44 44 0 0 0 536 124 V 196 Z" fill="#3a2d20" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M -10 ${206 + i * 10} C 300 ${200 + i * 10} 800 ${214 + i * 10} ${W + 10} ${204 + i * 10}`} fill="none" stroke="#c9772e" strokeOpacity={0.15} />
      ))}
    </g>
  );
}
