/**
 * Scene geometry for the Threshold, in viewBox units.
 * Two compositions so the round room reads well on wide screens and on phones.
 */

import type { ChamberId } from "@/content/chambers";

export interface Pt {
  x: number;
  y: number;
}

export interface SceneLayout {
  w: number;
  h: number;
  dome: { cx: number; cy: number; rx: number; ry: number };
  opening: { cx: number; cy: number; rx: number; ry: number };
  wall: { top: number; bottom: number };
  rings: { cx: number; cy: number; rx: number; ry: number; size: number }[];
  table: { cx: number; cy: number; rx: number; ry: number; thickness: number; hole: { rx: number; ry: number } };
  doors: Record<ChamberId, Pt & { w: number; h: number }>;
  objects: {
    scrying: Pt & { w: number };
    chart: Pt & { w: number };
    ribbons: Pt & { w: number };
    key: Pt & { w: number };
  };
}

export const LANDSCAPE: SceneLayout = {
  w: 1600,
  h: 1000,
  dome: { cx: 800, cy: 40, rx: 1020, ry: 400 },
  opening: { cx: 800, cy: 118, rx: 160, ry: 92 },
  wall: { top: 300, bottom: 600 },
  rings: [
    { cx: 800, cy: 590, rx: 820, ry: 300, size: 17 },
    { cx: 800, cy: 600, rx: 760, ry: 262, size: 14 },
    { cx: 800, cy: 612, rx: 700, ry: 226, size: 12 },
  ],
  table: { cx: 800, cy: 735, rx: 560, ry: 205, thickness: 30, hole: { rx: 178, ry: 60 } },
  doors: {
    veiled: { x: 215, y: 470, w: 132, h: 210 },
    echoes: { x: 800, y: 395, w: 104, h: 168 },
    dust: { x: 1385, y: 470, w: 132, h: 210 },
  },
  objects: {
    scrying: { x: 540, y: 775, w: 150 },
    chart: { x: 1055, y: 790, w: 150 },
    ribbons: { x: 1270, y: 690, w: 104 },
    key: { x: 880, y: 868, w: 70 },
  },
};

export const PORTRAIT: SceneLayout = {
  w: 900,
  h: 1600,
  dome: { cx: 450, cy: 60, rx: 760, ry: 420 },
  opening: { cx: 450, cy: 150, rx: 120, ry: 74 },
  wall: { top: 360, bottom: 760 },
  rings: [
    { cx: 450, cy: 760, rx: 520, ry: 330, size: 15 },
    { cx: 450, cy: 772, rx: 470, ry: 290, size: 12.5 },
    { cx: 450, cy: 784, rx: 420, ry: 252, size: 11 },
  ],
  table: { cx: 450, cy: 1095, rx: 410, ry: 200, thickness: 28, hole: { rx: 128, ry: 50 } },
  doors: {
    veiled: { x: 205, y: 650, w: 124, h: 196 },
    echoes: { x: 450, y: 560, w: 108, h: 172 },
    dust: { x: 695, y: 650, w: 124, h: 196 },
  },
  objects: {
    scrying: { x: 270, y: 1120, w: 150 },
    chart: { x: 625, y: 1135, w: 150 },
    ribbons: { x: 790, y: 1010, w: 100 },
    key: { x: 500, y: 1240, w: 76 },
  },
};

export const pct = (v: number, of: number) => `${(v / of) * 100}%`;
