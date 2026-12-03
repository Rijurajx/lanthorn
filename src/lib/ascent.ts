import { INTERESTS, RANKS, THRESHOLDS, type Rank } from "@/config/archive";
import type { ChamberId } from "@/content/chambers";

export type RegionState = "unseen" | "glimpsed" | "visited" | "known";

export interface FolioRecord {
  title: string;
  chamber?: ChamberId;
  firstSeen: number;
  lastSeen: number;
  activeSeconds: number;
  read: boolean;
  unfurled: boolean;
  depth: number;
  undervault: boolean;
  candleMinutesAwarded: number;
}

export interface TrailStep {
  title: string;
  at: number;
  chamber?: ChamberId;
  depth: number;
}

export interface Note {
  text: string;
  at: number;
}

export interface InterestWeight {
  w: number;
  t: number;
  label: string;
}

export interface CabinetItem {
  key: string;
  title: string;
  displayTitle: string;
  description?: string;
  thumb?: { src: string; width: number; height: number };
  at: number;
}

export interface Cabinet {
  id: string;
  name: string;
  note: string;
  createdAt: number;
  items: CabinetItem[];
}

export interface Progress {
  points: number;
  candlelightSeconds: number;
  folios: Record<string, FolioRecord>;
  trail: TrailStep[];
  chambersVisited: ChamberId[];
  regions: Record<ChamberId, RegionState>;
  /** Local calendar days visited, YYYY-MM-DD. */
  days: string[];
  ribbons: string[];
  /** folio key -> paragraph index -> note */
  marginalia: Record<string, Record<number, Note>>;
  doorsWalked: string[];
  kindled: string[];
  sealed: string[];
  lastLetter?: Note;
  interests: Record<string, InterestWeight>;
  undervaultCrossed: boolean;
  /** Star ids chosen in the Constellation. */
  constellation: string[];
  constellationAsked: boolean;
  /** Folio keys the visitor lit a candle for (likes). */
  candles: string[];
  /** Folio keys the visitor sealed from their Gallery. */
  hidden: string[];
  cabinets: Cabinet[];
}

export function emptyProgress(): Progress {
  return {
    points: 0,
    candlelightSeconds: 0,
    folios: {},
    trail: [],
    chambersVisited: [],
    regions: { veiled: "glimpsed", echoes: "unseen", dust: "unseen" },
    days: [],
    ribbons: [],
    marginalia: {},
    doorsWalked: [],
    kindled: [],
    sealed: [],
    interests: {},
    undervaultCrossed: false,
    constellation: [],
    constellationAsked: false,
    candles: [],
    hidden: [],
    cabinets: [],
  };
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function computeRank(p: Pick<Progress, "points" | "days">): Rank {
  const distinctDays = p.days.length;
  const returnDays = Math.max(0, distinctDays - 1);
  let result: Rank = "wanderer";
  for (const r of RANKS) {
    const t = THRESHOLDS[r];
    if (p.points < t.points) break;
    if (t.returnDays && returnDays < t.returnDays) break;
    if (t.distinctDays && distinctDays < t.distinctDays) break;
    result = r;
  }
  return result;
}

/** Progress toward the next rank, 0..1, for quiet visual cues only (never a progress bar). */
export function ascentFraction(p: Pick<Progress, "points" | "days">): number {
  const r = computeRank(p);
  const i = RANKS.indexOf(r);
  if (i === RANKS.length - 1) return 1;
  const from = THRESHOLDS[r].points;
  const to = THRESHOLDS[RANKS[i + 1]].points;
  return Math.min(1, Math.max(0, (p.points - from) / (to - from)));
}

/** Synthetic progress used by judge mode so every feature reads one code path. */
export function progressForRank(rank: Rank, base: Progress): Progress {
  const t = THRESHOLDS[rank];
  const needDays = Math.max(t.distinctDays ?? 0, (t.returnDays ?? 0) + 1, 1);
  const days: string[] = [];
  for (let i = needDays - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(todayKey(d));
  }
  const idx = RANKS.indexOf(rank);
  return {
    ...base,
    points: t.points,
    days,
    regions: {
      veiled: idx >= 0 ? (idx >= 1 ? "visited" : "glimpsed") : "unseen",
      echoes: idx >= 1 ? "visited" : "unseen",
      dust: idx >= 1 ? (idx >= 3 ? "known" : "visited") : "unseen",
    },
    chambersVisited: idx >= 1 ? ["veiled", "echoes", "dust"] : [],
    undervaultCrossed: idx >= 3,
  };
}

/** Interest weight after exponential decay. */
export function decayed(iw: InterestWeight, now = Date.now()): number {
  const days = (now - iw.t) / 86_400_000;
  return iw.w * Math.pow(0.5, days / INTERESTS.halfLifeDays);
}

export function folioKey(title: string): string {
  return title.replace(/_/g, " ").trim().toLowerCase();
}
