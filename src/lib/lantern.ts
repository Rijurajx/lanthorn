/**
 * The lantern: the one light source (docs/04 sections 4 and 9).
 * A tiny controller outside React so many components can read the light's position
 * every frame without re-rendering. The <Lantern/> layer drives the loop.
 */

export type LanternMode = "off" | "explore" | "read";

type Listener = () => void;

export const lanternState = {
  mode: "off" as LanternMode,
  /** Smoothed position in CSS pixels. */
  x: 0,
  y: 0,
  /** Target position (pointer or focused element). */
  tx: 0,
  ty: 0,
  hasPointer: false,
  /** Current radius in pixels (after flicker). */
  r: 0,
  /** Share of the screen from rank (animated). */
  reach: 0.18,
  /** Multiplier from Depth in the Undervaults. */
  depthFactor: 1,
  /** A temporary swell multiplier (rank-up, gate). */
  swell: 1,
  clearSight: false,
  hung: false,
  keeperGlow: false,
};

const listeners = new Set<Listener>();

export const lantern = {
  setMode(mode: LanternMode) {
    lanternState.mode = mode;
    listeners.forEach((l) => l());
  },
  moveTo(x: number, y: number) {
    lanternState.tx = x;
    lanternState.ty = y;
  },
  jumpTo(x: number, y: number) {
    lanternState.tx = lanternState.x = x;
    lanternState.ty = lanternState.y = y;
  },
  /** Move the light to an element (keyboard focus keeps the light with the visitor). */
  moveToElement(el: Element) {
    const r = el.getBoundingClientRect();
    lanternState.tx = r.left + r.width / 2;
    lanternState.ty = r.top + r.height / 2;
  },
  /** Distance-based brightness 0..1 for a point, used to reveal things near the light. */
  illumination(px: number, py: number): number {
    const { x, y, r, mode, clearSight } = lanternState;
    if (mode === "off" || clearSight) return 1;
    const d = Math.hypot(px - x, py - y);
    const t = 1 - d / Math.max(1, r);
    return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
