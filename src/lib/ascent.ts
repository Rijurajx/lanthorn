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
  /** Shared in the Gallery when the visitor has taken the lamp. Local cabinets default to public on import. */
  isPublic?: boolean;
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
  /** Lores the visitor has written: their own Chambers, with their own maps. */
  lores?: Lore[];
  /** Ids of lores deleted here, so a sync does not bring them back. */
  loresRemoved?: string[];
  /** Stars the visitor has made for themselves. */
  customStars?: CustomStar[];
  /** Chosen stars that are dimmed: kept in the Constellation, but not feeding the Gallery. */
  dimmedStars?: string[];
}

/** A visitor-written Chamber. Its Folios are real Wikipedia titles; nothing is generated. */
export interface Lore {
  id: string;
  name: string;
  /** One plain line saying what the lore is about. */
  about: string;
  /** Ink colour of its banner, tags and map. */
  tint: string;
  /** How its map is drawn: which marks stand for its places. */
  mood: LoreMood;
  folios: { title: string; line?: string }[];
  createdAt: number;
  updatedAt: number;
}
export type LoreMood = "mountains" | "forest" | "ruins" | "sea" | "stars" | "city";

export interface CustomStar {
  id: string;
  name: string;
  hint: string;
  seeds: string[];
  createdAt: number;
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

const REGION_ORDER: RegionState[] = ["unseen", "glimpsed", "visited", "known"];
const union = <T,>(a: T[], b: T[]) => [...new Set([...a, ...b])];

/**
 * Merge two memories of the same visitor (this browser and their account) without losing either.
 * Sets are unioned, reading time takes the larger, regions take the more explored state,
 * the trail is interleaved by time. Points take the larger (they are earned, never spent).
 */
export function mergeProgress(local: Progress, remote: Partial<Progress> | null | undefined): Progress {
  if (!remote) return local;
  const r: Progress = { ...emptyProgress(), ...remote } as Progress;
  const folios: Progress["folios"] = { ...r.folios };
  for (const [k, f] of Object.entries(local.folios)) {
    const o = folios[k];
    folios[k] = o
      ? {
          ...o,
          ...f,
          firstSeen: Math.min(o.firstSeen, f.firstSeen),
          lastSeen: Math.max(o.lastSeen, f.lastSeen),
          activeSeconds: Math.max(o.activeSeconds, f.activeSeconds),
          read: o.read || f.read,
          unfurled: o.unfurled || f.unfurled,
          depth: Math.min(o.depth, f.depth),
          candleMinutesAwarded: Math.max(o.candleMinutesAwarded, f.candleMinutesAwarded),
        }
      : f;
  }
  const regions = { ...local.regions };
  for (const k of Object.keys(regions) as (keyof Progress["regions"])[]) {
    const a = REGION_ORDER.indexOf(local.regions[k]);
    const b = REGION_ORDER.indexOf(r.regions?.[k] ?? "unseen");
    regions[k] = REGION_ORDER[Math.max(a, b)];
  }
  const marginalia: Progress["marginalia"] = { ...r.marginalia };
  for (const [k, notes] of Object.entries(local.marginalia)) {
    marginalia[k] = { ...(marginalia[k] ?? {}) };
    for (const [i, n] of Object.entries(notes)) {
      const o = marginalia[k][Number(i)];
      if (!o || o.at < n.at) marginalia[k][Number(i)] = n;
    }
  }
  const interests: Progress["interests"] = { ...r.interests };
  for (const [k, iw] of Object.entries(local.interests)) {
    const o = interests[k];
    interests[k] = !o ? iw : decayed(o) > decayed(iw) ? o : iw;
  }
  const seenTrail = new Set<string>();
  const trail = [...r.trail, ...local.trail]
    .sort((a, b) => a.at - b.at)
    .filter((t) => {
      const id = `${t.title}@${t.at}`;
      if (seenTrail.has(id)) return false;
      seenTrail.add(id);
      return true;
    })
    .slice(-200);
  const lastLetter = !local.lastLetter ? r.lastLetter : !r.lastLetter ? local.lastLetter : local.lastLetter.at >= r.lastLetter.at ? local.lastLetter : r.lastLetter;
  return {
    ...local,
    points: Math.max(local.points, r.points ?? 0),
    candlelightSeconds: Math.max(local.candlelightSeconds, r.candlelightSeconds ?? 0),
    folios,
    trail,
    chambersVisited: union(local.chambersVisited, r.chambersVisited ?? []),
    regions,
    days: union(local.days, r.days ?? []).sort(),
    ribbons: union(local.ribbons, r.ribbons ?? []),
    marginalia,
    doorsWalked: union(local.doorsWalked, r.doorsWalked ?? []),
    kindled: union(local.kindled, r.kindled ?? []),
    sealed: union(local.sealed, r.sealed ?? []),
    lastLetter,
    interests,
    undervaultCrossed: local.undervaultCrossed || !!r.undervaultCrossed,
    constellation: local.constellation.length ? local.constellation : r.constellation ?? [],
    constellationAsked: local.constellationAsked || !!r.constellationAsked,
    candles: union(local.candles, r.candles ?? []),
    hidden: union(local.hidden, r.hidden ?? []),
    cabinets: local.cabinets,
    ...mergeLoresAndStars(local, r),
  };
}

/** Lores and custom stars merge by id; the most recently edited copy wins; deletions stick. */
function mergeLoresAndStars(local: Progress, r: Partial<Progress>) {
  const loresRemoved = union(local.loresRemoved ?? [], r.loresRemoved ?? []);
  const gone = new Set(loresRemoved);
  const byId = new Map<string, Lore>();
  for (const l of [...(r.lores ?? []), ...(local.lores ?? [])]) {
    const o = byId.get(l.id);
    if (!o || o.updatedAt <= l.updatedAt) byId.set(l.id, l);
  }
  const stars = new Map<string, CustomStar>();
  for (const st of [...(r.customStars ?? []), ...(local.customStars ?? [])]) stars.set(st.id, st);
  return {
    lores: [...byId.values()].filter((l) => !gone.has(l.id)).sort((a, b) => a.createdAt - b.createdAt),
    loresRemoved,
    customStars: [...stars.values()],
    dimmedStars: local.dimmedStars ?? r.dimmedStars ?? [],
  };
}
