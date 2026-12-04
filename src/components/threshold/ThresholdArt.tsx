"use client";

/**
 * The round room, drawn in code: a painted dome with an opening of light, a wall of endless
 * books, a spiral of script that turns once every two minutes with blurred walkers on it,
 * and a great round table piled with papers. Each depth is its own layer for parallax.
 */

import { memo, useMemo } from "react";
import { SCRIPT_READABLE, type Rank } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER } from "@/content/chambers";
import { hashString, seeded } from "@/lib/rng";
import { toScript } from "@/lib/script";
import type { SceneLayout } from "./layout";

function ellipsePath(cx: number, cy: number, rx: number, ry: number, laps = 2) {
  // Start at the left, go over the top (clockwise on screen), repeat for a seamless loop.
  let d = `M ${cx - rx} ${cy}`;
  for (let i = 0; i < laps; i++) d += ` A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`;
  return d;
}

function upperArc(cx: number, cy: number, rx: number, ry: number) {
  return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
}

const SPIRAL_PHRASES = [
  "To wander is to begin",
  "The light follows those who go on",
  "What the world forgets is kept here",
  "Read slowly",
  "Leave something in the margins",
  "Keep the light let others wander",
  "The ink runs thin beyond the doors",
  "Every keeper was once a stranger",
  ...CHAMBER_ORDER.flatMap((id) => CHAMBERS[id].folios.slice(0, 4).map((f) => f.title)),
];

/* ---------------- dome ---------------- */

export const DomeLayer = memo(function DomeLayer({ L }: { L: SceneLayout }) {
  const { dome, opening } = L;
  const figures = useMemo(() => {
    const r = seeded(77);
    return Array.from({ length: 70 }, () => {
      const a = Math.PI * (0.05 + r() * 0.9);
      const dist = 0.38 + r() * 0.55;
      return {
        x: opening.cx + Math.cos(a) * dome.rx * dist * (r() < 0.5 ? -1 : 1),
        y: opening.cy + Math.sin(a) * dome.ry * dist * 0.75,
        s: 6 + r() * 16,
        rot: r() * 360,
        warm: r() < 0.35,
      };
    });
  }, [dome, opening]);

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="dome-paint" cx="50%" cy="20%" r="70%">
          <stop offset="0" stopColor="#6a604f" />
          <stop offset="0.22" stopColor="#3d4b52" />
          <stop offset="0.55" stopColor="#22343b" />
          <stop offset="1" stopColor="#0c1118" />
        </radialGradient>
        <radialGradient id="opening-light" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f4ead0" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#e9d3a2" stopOpacity="0.75" />
          <stop offset="0.75" stopColor="#c9772e" stopOpacity="0.35" />
          <stop offset="1" stopColor="#c9772e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="light-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e9c8" stopOpacity="0.30" />
          <stop offset="0.35" stopColor="#efd9a8" stopOpacity="0.16" />
          <stop offset="0.75" stopColor="#e6b566" stopOpacity="0.06" />
          <stop offset="1" stopColor="#e6b566" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="light-shaft-edges" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.22" stopColor="#fff" />
          <stop offset="0.78" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="light-shaft-mask" maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="url(#light-shaft-edges)" />
        </mask>
        <filter id="light-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="light-softer" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="48" />
        </filter>
        <radialGradient id="dome-vignette" cx="50%" cy="10%" r="80%">
          <stop offset="0.5" stopColor="#0c1118" stopOpacity="0" />
          <stop offset="1" stopColor="#0c1118" stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <rect width={L.w} height={L.h} fill="#0c1118" />
      <ellipse cx={dome.cx} cy={dome.cy} rx={dome.rx} ry={dome.ry} fill="url(#dome-paint)" />
      {/* the mural: storm cloud figures in ink and faded ochre */}
      <g filter="url(#ink-rough-strong)" opacity="0.7">
        {figures.map((f, i) => (
          <ellipse
            key={i}
            cx={f.x}
            cy={f.y}
            rx={f.s}
            ry={f.s * 0.45}
            transform={`rotate(${f.rot} ${f.x} ${f.y})`}
            fill={f.warm ? "#7d5632" : "#3d5560"}
          />
        ))}
      </g>
      {/* the opening of light: a wide soft halo, a bright core, and no hard rim */}
      <ellipse cx={opening.cx} cy={opening.cy} rx={opening.rx * 3.2} ry={opening.ry * 3.4} fill="url(#opening-light)" opacity="0.32" filter="url(#light-softer)" />
      <ellipse cx={opening.cx} cy={opening.cy} rx={opening.rx * 1.25} ry={opening.ry * 1.3} fill="url(#opening-light)" opacity="0.85" filter="url(#light-soft)" className="opening-breath" />
      <ellipse cx={opening.cx} cy={opening.cy} rx={opening.rx * 0.7} ry={opening.ry * 0.7} fill="#fbf3dd" opacity="0.55" filter="url(#light-soft)" />
      {/* the shaft: a cone that widens as it falls, blurred at every edge, fading before the table */}
      <g mask="url(#light-shaft-mask)" className="mix-blend-screen">
        <path
          d={`M ${opening.cx - opening.rx * 0.8} ${opening.cy} L ${L.table.cx - L.table.rx * 0.72} ${L.table.cy + L.table.ry * 0.2} L ${L.table.cx + L.table.rx * 0.72} ${L.table.cy + L.table.ry * 0.2} L ${opening.cx + opening.rx * 0.8} ${opening.cy} Z`}
          fill="url(#light-shaft)"
          filter="url(#light-softer)"
        />
        <path
          d={`M ${opening.cx - opening.rx * 0.45} ${opening.cy} L ${L.table.cx - L.table.rx * 0.32} ${L.table.cy} L ${L.table.cx + L.table.rx * 0.32} ${L.table.cy} L ${opening.cx + opening.rx * 0.45} ${opening.cy} Z`}
          fill="url(#light-shaft)"
          opacity="0.7"
          filter="url(#light-soft)"
        />
      </g>
      <ellipse cx={dome.cx} cy={dome.cy} rx={dome.rx} ry={dome.ry} fill="url(#dome-vignette)" />
    </svg>
  );
});

/* ---------------- wall of books + spiral ---------------- */

export const WallLayer = memo(function WallLayer({ L, rank }: { L: SceneLayout; rank: Rank }) {
  const { wall } = L;
  const spines = useMemo(() => {
    const r = seeded(4242);
    const out: { x: number; y: number; w: number; h: number; c: string; lean: number }[] = [];
    const shelves = 6;
    const palette = ["#3a2b20", "#4a3526", "#2b3a3f", "#5a2a22", "#3f3a2a", "#25313a", "#6b5236", "#2e2418"];
    for (let s = 0; s < shelves; s++) {
      const y = wall.top + 30 + s * ((wall.bottom - wall.top - 40) / shelves);
      const shelfH = (wall.bottom - wall.top - 40) / shelves - 6;
      let x = -20;
      while (x < L.w + 20) {
        const w = 5 + r() * 11;
        const h = shelfH * (0.62 + r() * 0.36);
        out.push({ x, y: y + shelfH - h, w, h, c: palette[Math.floor(r() * palette.length)], lean: r() < 0.06 ? (r() - 0.5) * 18 : 0 });
        x += w + (r() < 0.08 ? 10 + r() * 30 : 0.6);
      }
    }
    return out;
  }, [L.w, wall]);

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="wall-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1118" stopOpacity="0.92" />
          <stop offset="0.45" stopColor="#0c1118" stopOpacity="0.45" />
          <stop offset="1" stopColor="#0c1118" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="wall-sides" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0c1118" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#0c1118" stopOpacity="0" />
          <stop offset="0.75" stopColor="#0c1118" stopOpacity="0" />
          <stop offset="1" stopColor="#0c1118" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <rect x="0" y={wall.top} width={L.w} height={wall.bottom - wall.top + 260} fill="#141f25" />
      <g filter="url(#ink-rough)">
        {spines.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            fill={b.c}
            transform={b.lean ? `rotate(${b.lean} ${b.x + b.w / 2} ${b.y + b.h})` : undefined}
          />
        ))}
      </g>
      <rect x="0" y={wall.top} width={L.w} height={wall.bottom - wall.top + 260} fill="url(#wall-shade)" />
      <rect x="0" y={wall.top} width={L.w} height={wall.bottom - wall.top + 260} fill="url(#wall-sides)" />
      <SpiralRings L={L} rank={rank} />
    </svg>
  );
});

function SpiralRings({ L, rank }: { L: SceneLayout; rank: Rank }) {
  const readable = SCRIPT_READABLE[rank];
  const rings = useMemo(
    () =>
      L.rings.map((ring, ri) => {
        const r = seeded(900 + ri);
        const circumference = Math.PI * (3 * (ring.rx + ring.ry) - Math.sqrt((3 * ring.rx + ring.ry) * (ring.rx + 3 * ring.ry)));
        const approxChars = Math.floor(circumference / (ring.size * 0.62));
        const parts: { text: string; threshold: number }[] = [];
        let len = 0;
        while (len < approxChars) {
          const phrase = SPIRAL_PHRASES[Math.floor(r() * SPIRAL_PHRASES.length)];
          parts.push({ text: phrase, threshold: (hashString(phrase + ri) % 1000) / 1000 });
          len += phrase.length + 3;
        }
        return { ...ring, parts, id: `ring-${ri}`, dur: 120 + ri * 35, reverse: ri === 1 };
      }),
    [L.rings],
  );

  return (
    <g>
      <defs>
        {rings.map((ring) => (
          <path key={ring.id} id={ring.id} d={ellipsePath(ring.cx, ring.cy, ring.rx, ring.ry)} fill="none" />
        ))}
        <linearGradient id="ring-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.82" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="ring-mask" maskUnits="userSpaceOnUse">
          {/* Only the far wall (upper arcs) shows; the near side would be behind the viewer. */}
          <rect x="0" y="0" width={L.w} height={L.rings[0].cy + 4} fill="url(#ring-fade)" />
        </mask>
      </defs>
      <g mask="url(#ring-mask)">
        {rings.map((ring, ri) => (
          <g key={ring.id}>
            <path d={upperArc(ring.cx, ring.cy, ring.rx, ring.ry)} fill="none" stroke="#9db2e0" strokeOpacity="0.08" strokeWidth="1" />
            <text fontSize={ring.size} fill="#9db2e0" opacity={0.5 - ri * 0.1} letterSpacing="1.5">
              <textPath href={`#${ring.id}`} startOffset="0%">
                {ring.parts.map((p, i) =>
                  p.threshold < readable ? (
                    <tspan key={i} fontFamily="var(--font-body)" fontStyle="italic" fill="#c8d4ee">
                      {p.text + "  ·  "}
                    </tspan>
                  ) : (
                    <tspan key={i} fontFamily="var(--font-script)">
                      {toScript(p.text) + "  ᛬  "}
                    </tspan>
                  ),
                )}
                <animate
                  attributeName="startOffset"
                  from={ring.reverse ? "50%" : "0%"}
                  to={ring.reverse ? "0%" : "50%"}
                  dur={`${ring.dur}s`}
                  repeatCount="indefinite"
                  className="motion-anim"
                />
              </textPath>
            </text>
            <Walkers ringIndex={ri} cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} />
          </g>
        ))}
      </g>
    </g>
  );
}

function Walkers({ ringIndex, cx, cy, rx, ry }: { ringIndex: number; cx: number; cy: number; rx: number; ry: number }) {
  const walkers = useMemo(() => {
    const r = seeded(31 + ringIndex * 7);
    const n = ringIndex === 0 ? 5 : 3;
    return Array.from({ length: n }, (_, i) => ({
      id: `${ringIndex}-${i}`,
      dur: 50 + r() * 70,
      begin: -r() * 90,
      reverse: r() < 0.4,
      scale: 0.75 + r() * 0.55 - ringIndex * 0.12,
      tone: r() < 0.5 ? "#31408c" : "#5a6a9a",
    }));
  }, [ringIndex]);
  const path = upperArc(cx, cy, rx, ry);
  return (
    <>
      {walkers.map((w) => (
        <g key={w.id} filter="url(#walker-blur)" opacity="0.55">
          <g transform={`scale(${w.scale})`}>
            <circle cx="0" cy="-30" r="4.2" fill={w.tone} />
            <path d="M -4 -24 C -6 -14 -6 -6 -4 0 L 4 0 C 6 -6 6 -14 4 -24 Z" fill={w.tone} />
            <path d="M -3 0 L -5 12 M 3 0 L 4 12" stroke={w.tone} strokeWidth="2.4" />
          </g>
          <animateMotion
            dur={`${w.dur}s`}
            begin={`${w.begin}s`}
            repeatCount="indefinite"
            path={path}
            keyPoints={w.reverse ? "1;0" : "0;1"}
            keyTimes="0;1"
            calcMode="linear"
          />
          <animate attributeName="opacity" values="0;0.55;0.55;0" keyTimes="0;0.15;0.85;1" dur={`${w.dur}s`} begin={`${w.begin}s`} repeatCount="indefinite" />
        </g>
      ))}
    </>
  );
}

/* ---------------- floor + table ---------------- */

export const TableLayer = memo(function TableLayer({ L }: { L: SceneLayout }) {
  const { table } = L;
  const papers = useMemo(() => {
    const r = seeded(2024);
    const items: { x: number; y: number; w: number; h: number; rot: number; c: string; book: boolean; lines: number }[] = [];
    const paperTones = ["#e0d2b2", "#d2c29e", "#e6d9bc", "#c4b38d", "#d9c9a6", "#cbb994"];
    const bookTones = ["#3a2b20", "#4a3526", "#2b3a3f", "#5a2a22", "#2e2418", "#6b5236"];
    let tries = 0;
    while (items.length < 120 && tries < 2000) {
      tries++;
      const a = r() * Math.PI * 2;
      const rr = 0.36 + r() * 0.6;
      const x = table.cx + Math.cos(a) * table.rx * rr;
      const y = table.cy + Math.sin(a) * table.ry * rr;
      const hx = (x - table.cx) / table.hole.rx;
      const hy = (y - table.cy) / table.hole.ry;
      if (hx * hx + hy * hy < 1.5) continue;
      const book = r() < 0.16;
      const s = book ? 28 + r() * 26 : 22 + r() * 34;
      items.push({
        x,
        y,
        w: s,
        h: s * (book ? 0.62 : 0.72 + r() * 0.5) * (table.ry / table.rx) * 1.6,
        rot: r() * 360,
        c: book ? bookTones[Math.floor(r() * bookTones.length)] : paperTones[Math.floor(r() * paperTones.length)],
        book,
        lines: book ? 0 : Math.floor(r() * 5),
      });
    }
    return items;
  }, [table]);

  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="floor-glow" cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#1b2a30" stopOpacity="0.7" />
          <stop offset="1" stopColor="#0c1118" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="table-light" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#e6d6b2" />
          <stop offset="0.55" stopColor="#c8b58d" />
          <stop offset="1" stopColor="#6f5d40" />
        </radialGradient>
        <clipPath id="table-top">
          <ellipse cx={table.cx} cy={table.cy} rx={table.rx} ry={table.ry} />
        </clipPath>
      </defs>
      <ellipse cx={table.cx} cy={table.cy + table.ry * 0.5} rx={table.rx * 1.5} ry={table.ry * 1.6} fill="url(#floor-glow)" />
      {/* the table's edge, then its top */}
      <ellipse cx={table.cx} cy={table.cy + table.thickness} rx={table.rx} ry={table.ry} fill="#2a1f16" />
      <g filter="url(#parchment)">
        <ellipse cx={table.cx} cy={table.cy} rx={table.rx} ry={table.ry} fill="url(#table-light)" />
      </g>
      <g clipPath="url(#table-top)">
        {papers.map((p, i) => (
          <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>
            <rect
              x={p.x - p.w / 2 + 1.5}
              y={p.y - p.h / 2 + 2}
              width={p.w}
              height={p.h}
              fill="#2e2418"
              opacity="0.18"
            />
            <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} fill={p.c} />
            {p.book && <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w * 0.12} height={p.h} fill="#000" opacity="0.25" />}
            {Array.from({ length: p.lines }, (_, k) => (
              <line
                key={k}
                x1={p.x - p.w / 2 + 3}
                x2={p.x + p.w / 2 - 3 - (k % 2) * 6}
                y1={p.y - p.h / 2 + 4 + k * 3.2}
                y2={p.y - p.h / 2 + 4 + k * 3.2}
                stroke="#2e2418"
                strokeOpacity="0.35"
                strokeWidth="0.8"
              />
            ))}
          </g>
        ))}
      </g>
      {/* the hole in the middle of the table */}
      <ellipse cx={table.cx} cy={table.cy - 4} rx={table.hole.rx} ry={table.hole.ry} fill="#0c1118" />
      <path
        d={`M ${table.cx - table.hole.rx} ${table.cy - 4} A ${table.hole.rx} ${table.hole.ry} 0 0 1 ${table.cx + table.hole.rx} ${table.cy - 4} L ${table.cx + table.hole.rx} ${table.cy - 4 + table.thickness * 0.8} A ${table.hole.rx} ${table.hole.ry} 0 0 0 ${table.cx - table.hole.rx} ${table.cy - 4 + table.thickness * 0.8} Z`}
        fill="#3a2b20"
        opacity="0.7"
      />
      <ellipse cx={table.cx} cy={table.cy} rx={table.rx} ry={table.ry} fill="none" stroke="#2e2418" strokeOpacity="0.55" strokeWidth="2" filter="url(#ink-rough)" />
    </svg>
  );
});
