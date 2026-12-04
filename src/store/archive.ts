"use client";

/**
 * The Archive's memory. Browser-only (localStorage), guest-first.
 * Judge mode swaps in synthetic progress and saves the real progress aside,
 * so it can never overwrite real state (docs/04 section 3.12).
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { INTERESTS, LIMITS, POINTS, RANKS, TIMING, rankIndex, type Rank } from "@/config/archive";
import { chamberOf, type ChamberId } from "@/content/chambers";
import { findStar } from "@/content/constellation";
import type { Card } from "@/lib/wiki";
import {
  computeRank,
  decayed,
  emptyProgress,
  folioKey,
  progressForRank,
  todayKey,
  type CabinetItem,
  type CustomStar,
  type Lore,
  type Progress,
} from "@/lib/ascent";

export interface Settings {
  hush: boolean;
  clearSight: boolean;
  lastSeenRank: Rank;
  seenReach: boolean;
  /** "carried": the lantern follows the cursor (the flashlight). "hung": even light everywhere. */
  light?: "carried" | "hung";
}

export type InterestSignal = keyof typeof INTERESTS.signalWeights;
export type CabinetCard = Pick<Card, "title" | "displayTitle" | "description" | "thumb">;

interface ArchiveState {
  progress: Progress;
  settings: Settings;
  judge: null | { saved: Progress; savedRank: Rank };
  /** Set when a rank-up moment should play. Consumed by the RankUp layer. */
  pendingRankUp: Rank | null;
  sessionStarted: boolean;

  startSession: () => { returning: boolean };
  openFolio: (input: { title: string; depth: number; viaDoor?: boolean; undervault?: boolean }) => void;
  recordActive: (title: string, seconds: number) => void;
  markUnfurled: (title: string) => void;
  enterChamber: (id: ChamberId) => void;
  glimpseChamber: (id: ChamberId) => void;
  crossUndervault: () => void;
  toggleRibbon: (title: string) => void;
  setMarginalia: (title: string, paragraph: number, text: string) => void;
  deleteMarginalia: (title: string, paragraph: number) => void;
  toggleKindle: (title: string) => void;
  toggleSeal: (title: string) => void;
  setLastLetter: (text: string) => void;
  addInterest: (topics: { key: string; label: string }[], signal: InterestSignal) => void;

  setConstellation: (starIds: string[]) => void;
  markConstellationAsked: () => void;
  toggleCandle: (card: Pick<Card, "title">) => boolean;
  hideFromGallery: (card: Pick<Card, "title">, sourceKey?: string) => void;
  /** Light or dim a chosen star (dimmed stars stay chosen but stop feeding the Gallery). */
  toggleStarDim: (id: string) => void;
  addStar: (id: string) => void;
  removeStar: (id: string) => void;
  makeStar: (star: { name: string; hint: string; seeds: string[] }) => string;
  unmakeStar: (id: string) => void;
  createLore: (lore: Omit<Lore, "id" | "createdAt" | "updatedAt">) => string;
  updateLore: (id: string, patch: Partial<Omit<Lore, "id" | "createdAt">>) => void;
  deleteLore: (id: string) => void;
  createCabinet: (name: string, note?: string) => string;
  renameCabinet: (id: string, name: string, note: string) => void;
  deleteCabinet: (id: string) => void;
  setCabinetPublic: (id: string, isPublic: boolean) => void;
  toggleInCabinet: (id: string, card: CabinetCard) => boolean;

  setHush: (v: boolean) => void;
  setClearSight: (v: boolean) => void;
  setLight: (v: "carried" | "hung") => void;
  markReachSeen: () => void;
  beginAgain: () => void;

  enterJudge: (rank: Rank) => void;
  setJudgeRank: (rank: Rank) => void;
  exitJudge: () => void;

  consumeRankUp: () => void;

  /** Used by the account sync: replace memory after merging with the account's copy. */
  replaceProgress: (p: Progress) => void;
  setCabinets: (c: Progress["cabinets"]) => void;
}

const initialSettings: Settings = {
  hush: false,
  clearSight: false,
  lastSeenRank: "wanderer",
  seenReach: false,
};

/** Apply points and detect a rank-up. */
function withPoints(state: ArchiveState, progress: Progress, add: number): Partial<ArchiveState> {
  const next = { ...progress, points: progress.points + add };
  const rank = computeRank(next);
  if (rankIndex(rank) > rankIndex(state.settings.lastSeenRank)) {
    return {
      progress: next,
      pendingRankUp: rank,
      settings: { ...state.settings, lastSeenRank: rank },
    };
  }
  return { progress: next };
}

/** At most this many Folios in one lore: enough for a wall and a map, few enough to stay calm. */
export const LORE_MAX_FOLIOS = 24;

function dedupeFolios(folios: Lore["folios"]): Lore["folios"] {
  const seen = new Set<string>();
  return folios.filter((f) => {
    const k = folioKey(f.title);
    if (!f.title.trim() || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export const useArchive = create<ArchiveState>()(
  persist(
    (set, get) => ({
      progress: emptyProgress(),
      settings: initialSettings,
      judge: null,
      pendingRankUp: null,
      sessionStarted: false,

      startSession: () => {
        const s = get();
        if (s.sessionStarted) return { returning: s.progress.days.length > 1 || s.settings.seenReach };
        const today = todayKey();
        const p = s.progress;
        const hadVisits = p.days.length > 0;
        const isNewDay = !p.days.includes(today);
        const returning = hadVisits || s.settings.seenReach;
        if (isNewDay) {
          const progress = { ...p, days: [...p.days, today] };
          set({ sessionStarted: true, ...withPoints(s, progress, hadVisits ? POINTS.returnDay : 0) });
        } else {
          set({ sessionStarted: true });
        }
        return { returning };
      },

      openFolio: ({ title, depth, viaDoor, undervault }) => {
        const s = get();
        const key = folioKey(title);
        const p = s.progress;
        const now = Date.now();
        const existing = p.folios[key];
        const chamber = chamberOf(title);
        const folios = {
          ...p.folios,
          [key]: existing
            ? { ...existing, lastSeen: now, depth: Math.min(existing.depth, depth) }
            : {
                title,
                chamber,
                firstSeen: now,
                lastSeen: now,
                activeSeconds: 0,
                read: false,
                unfurled: false,
                depth,
                undervault: !!undervault,
                candleMinutesAwarded: 0,
              },
        };
        const last = p.trail[p.trail.length - 1];
        const trail =
          last && folioKey(last.title) === key
            ? p.trail
            : [...p.trail, { title, at: now, chamber, depth }].slice(-200);
        let doorsWalked = p.doorsWalked;
        let add = 0;
        if (viaDoor && !doorsWalked.includes(key)) {
          doorsWalked = [...doorsWalked, key];
          add += POINTS.whisperedDoor;
        }
        const progress = { ...p, folios, trail, doorsWalked };
        set(add ? withPoints(s, progress, add) : { progress });
        if (viaDoor) get().addInterest([{ key, label: title }], "doorFollowed");
      },

      recordActive: (title, seconds) => {
        const s = get();
        const key = folioKey(title);
        const p = s.progress;
        const f = p.folios[key];
        if (!f) return;
        const activeSeconds = f.activeSeconds + seconds;
        let add = 0;
        let read = f.read;
        let justRead = false;
        if (!read && activeSeconds >= TIMING.readAfterActiveSeconds) {
          read = true;
          justRead = true;
          add += POINTS.folioRead + (f.undervault ? POINTS.undervaultFolio : 0);
        }
        const minutes = Math.min(POINTS.candlelightMaxPerFolio, Math.floor(activeSeconds / 60));
        let candleMinutesAwarded = f.candleMinutesAwarded;
        if (minutes > candleMinutesAwarded) {
          add += (minutes - candleMinutesAwarded) * POINTS.candlelightPerMinute;
          candleMinutesAwarded = minutes;
        }
        const crossedLinger =
          f.activeSeconds < TIMING.lingerActiveSeconds && activeSeconds >= TIMING.lingerActiveSeconds;
        const progress: Progress = {
          ...p,
          candlelightSeconds: p.candlelightSeconds + seconds,
          folios: { ...p.folios, [key]: { ...f, activeSeconds, read, candleMinutesAwarded } },
        };
        set(add ? withPoints(s, progress, add) : { progress });
        if (justRead) get().addInterest([{ key, label: f.title }], "read");
        if (crossedLinger) get().addInterest([{ key, label: f.title }], "linger");
      },

      markUnfurled: (title) => {
        const s = get();
        const key = folioKey(title);
        const f = s.progress.folios[key];
        if (!f || f.unfurled) return;
        const progress = { ...s.progress, folios: { ...s.progress.folios, [key]: { ...f, unfurled: true } } };
        set(withPoints(s, progress, POINTS.unfurl));
        get().addInterest([{ key, label: f.title }], "unfurl");
      },

      enterChamber: (id) => {
        const s = get();
        const p = s.progress;
        const regions = { ...p.regions, [id]: p.regions[id] === "known" ? "known" : "visited" } as Progress["regions"];
        if (p.chambersVisited.includes(id)) {
          set({ progress: { ...p, regions } });
          return;
        }
        const progress = { ...p, regions, chambersVisited: [...p.chambersVisited, id] };
        set(withPoints(s, progress, POINTS.chamberFirstEntry));
      },

      glimpseChamber: (id) => {
        const p = get().progress;
        if (p.regions[id] !== "unseen") return;
        set({ progress: { ...p, regions: { ...p.regions, [id]: "glimpsed" } } });
      },

      crossUndervault: () => {
        const p = get().progress;
        if (p.undervaultCrossed) return;
        set({ progress: { ...p, undervaultCrossed: true } });
      },

      toggleRibbon: (title) => {
        const p = get().progress;
        const key = folioKey(title);
        const has = p.ribbons.includes(key);
        set({ progress: { ...p, ribbons: has ? p.ribbons.filter((r) => r !== key) : [...p.ribbons, key] } });
        if (!has) get().addInterest([{ key, label: title }], "ribbon");
      },

      setMarginalia: (title, paragraph, text) => {
        const s = get();
        const key = folioKey(title);
        const p = s.progress;
        const clean = text.slice(0, LIMITS.marginaliaChars).trim();
        if (!clean) return;
        const forFolio = p.marginalia[key] ?? {};
        const isNew = !forFolio[paragraph];
        const progress = {
          ...p,
          marginalia: { ...p.marginalia, [key]: { ...forFolio, [paragraph]: { text: clean, at: Date.now() } } },
        };
        set(isNew ? withPoints(s, progress, POINTS.marginalia) : { progress });
        if (isNew) get().addInterest([{ key, label: title }], "marginalia");
      },

      deleteMarginalia: (title, paragraph) => {
        const p = get().progress;
        const key = folioKey(title);
        const forFolio = { ...(p.marginalia[key] ?? {}) };
        delete forFolio[paragraph];
        set({ progress: { ...p, marginalia: { ...p.marginalia, [key]: forFolio } } });
      },

      toggleKindle: (title) => {
        const p = get().progress;
        const key = folioKey(title);
        const has = p.kindled.includes(key);
        set({
          progress: {
            ...p,
            kindled: has ? p.kindled.filter((k) => k !== key) : [...p.kindled, key],
            sealed: p.sealed.filter((k) => k !== key),
          },
        });
      },

      toggleSeal: (title) => {
        const p = get().progress;
        const key = folioKey(title);
        const has = p.sealed.includes(key);
        set({
          progress: {
            ...p,
            sealed: has ? p.sealed.filter((k) => k !== key) : [...p.sealed, key],
            kindled: p.kindled.filter((k) => k !== key),
          },
        });
      },

      setLastLetter: (text) => {
        const p = get().progress;
        const clean = text.slice(0, LIMITS.lastLetterChars).trim();
        set({ progress: { ...p, lastLetter: clean ? { text: clean, at: Date.now() } : undefined } });
      },

      addInterest: (topics, signal) => {
        const p = get().progress;
        const now = Date.now();
        const weight = INTERESTS.signalWeights[signal];
        const interests = { ...p.interests };
        for (const t of topics) {
          const prev = interests[t.key];
          const base = prev ? decayed(prev, now) : 0;
          interests[t.key] = { w: base + weight, t: now, label: t.label };
        }
        // Keep the model small: drop the faintest topics beyond 300.
        const keys = Object.keys(interests);
        if (keys.length > 300) {
          keys
            .sort((a, b) => decayed(interests[a], now) - decayed(interests[b], now))
            .slice(0, keys.length - 300)
            .forEach((k) => delete interests[k]);
        }
        set({ progress: { ...p, interests } });
      },

      setConstellation: (starIds) => {
        const p = get().progress;
        const added = starIds.filter((id) => !p.constellation.includes(id));
        set({ progress: { ...p, constellation: starIds, constellationAsked: true } });
        const topics = added.flatMap((id) => (findStar(id, p.customStars)?.seeds ?? []).map((t) => ({ key: folioKey(t), label: t })));
        if (topics.length) get().addInterest(topics, "star");
      },

      markConstellationAsked: () => {
        const p = get().progress;
        if (!p.constellationAsked) set({ progress: { ...p, constellationAsked: true } });
      },

      toggleCandle: (card) => {
        const p = get().progress;
        const key = folioKey(card.title);
        const lit = !p.candles.includes(key);
        set({ progress: { ...p, candles: lit ? [...p.candles, key] : p.candles.filter((k) => k !== key) } });
        if (lit) get().addInterest([{ key, label: card.title }], "candle");
        return lit;
      },

      hideFromGallery: (card, sourceKey) => {
        const p = get().progress;
        const key = folioKey(card.title);
        const interests = { ...p.interests };
        for (const k of [key, sourceKey].filter(Boolean) as string[]) {
          if (interests[k]) interests[k] = { ...interests[k], w: decayed(interests[k]) * INTERESTS.hideKeeps, t: Date.now() };
        }
        set({ progress: { ...p, interests, hidden: p.hidden.includes(key) ? p.hidden : [...p.hidden, key] } });
      },

      toggleStarDim: (id) => {
        const p = get().progress;
        const dim = new Set(p.dimmedStars ?? []);
        if (dim.has(id)) dim.delete(id);
        else dim.add(id);
        set({ progress: { ...p, dimmedStars: [...dim] } });
      },

      addStar: (id) => {
        const p = get().progress;
        if (p.constellation.includes(id)) {
          if ((p.dimmedStars ?? []).includes(id)) get().toggleStarDim(id);
          return;
        }
        get().setConstellation([...p.constellation, id]);
      },

      removeStar: (id) => {
        const p = get().progress;
        set({ progress: { ...p, constellation: p.constellation.filter((x) => x !== id), dimmedStars: (p.dimmedStars ?? []).filter((x) => x !== id) } });
      },

      makeStar: ({ name, hint, seeds }) => {
        const p = get().progress;
        const id = `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
        const star: CustomStar = { id, name: name.trim().slice(0, 40), hint: hint.trim().slice(0, 60), seeds: [...new Set(seeds.map((t) => t.trim()).filter(Boolean))].slice(0, 8), createdAt: Date.now() };
        set({ progress: { ...p, customStars: [...(p.customStars ?? []), star] } });
        get().setConstellation([...get().progress.constellation, id]);
        return id;
      },

      unmakeStar: (id) => {
        const p = get().progress;
        set({
          progress: {
            ...p,
            customStars: (p.customStars ?? []).filter((x) => x.id !== id),
            constellation: p.constellation.filter((x) => x !== id),
            dimmedStars: (p.dimmedStars ?? []).filter((x) => x !== id),
          },
        });
      },

      createLore: (lore) => {
        const p = get().progress;
        const id = `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const now = Date.now();
        const clean: Lore = {
          ...lore,
          id,
          name: lore.name.trim().slice(0, 48) || "An unnamed lore",
          about: lore.about.trim().slice(0, 140),
          folios: dedupeFolios(lore.folios).slice(0, LORE_MAX_FOLIOS),
          createdAt: now,
          updatedAt: now,
        };
        set({ progress: { ...p, lores: [...(p.lores ?? []), clean] } });
        return id;
      },

      updateLore: (id, patch) => {
        const p = get().progress;
        set({
          progress: {
            ...p,
            lores: (p.lores ?? []).map((l) =>
              l.id !== id
                ? l
                : {
                    ...l,
                    ...patch,
                    name: (patch.name ?? l.name).trim().slice(0, 48) || l.name,
                    about: (patch.about ?? l.about).trim().slice(0, 140),
                    folios: dedupeFolios(patch.folios ?? l.folios).slice(0, LORE_MAX_FOLIOS),
                    updatedAt: Date.now(),
                  },
            ),
          },
        });
      },

      deleteLore: (id) => {
        const p = get().progress;
        set({ progress: { ...p, lores: (p.lores ?? []).filter((l) => l.id !== id), loresRemoved: [...new Set([...(p.loresRemoved ?? []), id])] } });
      },

      createCabinet: (name, note = "") => {
        const p = get().progress;
        const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const clean = name.trim().slice(0, 60) || "An unnamed cabinet";
        set({ progress: { ...p, cabinets: [...p.cabinets, { id, name: clean, note: note.trim().slice(0, 280), createdAt: Date.now(), isPublic: true, items: [] }] } });
        return id;
      },

      renameCabinet: (id, name, note) => {
        const p = get().progress;
        set({
          progress: {
            ...p,
            cabinets: p.cabinets.map((c) => (c.id === id ? { ...c, name: name.trim().slice(0, 60) || c.name, note: note.trim().slice(0, 280) } : c)),
          },
        });
      },

      setCabinetPublic: (id, isPublic) => {
        const p = get().progress;
        set({ progress: { ...p, cabinets: p.cabinets.map((c) => (c.id === id ? { ...c, isPublic } : c)) } });
      },

      deleteCabinet: (id) => {
        const p = get().progress;
        set({ progress: { ...p, cabinets: p.cabinets.filter((c) => c.id !== id) } });
      },

      toggleInCabinet: (id, card) => {
        const p = get().progress;
        const key = folioKey(card.title);
        let placed = false;
        const cabinets = p.cabinets.map((c) => {
          if (c.id !== id) return c;
          if (c.items.some((i) => i.key === key)) return { ...c, items: c.items.filter((i) => i.key !== key) };
          placed = true;
          const item: CabinetItem = {
            key,
            title: card.title,
            displayTitle: card.displayTitle,
            description: card.description,
            thumb: card.thumb,
            at: Date.now(),
          };
          return { ...c, items: [item, ...c.items] };
        });
        set({ progress: { ...p, cabinets } });
        if (placed) get().addInterest([{ key, label: card.title }], "cabinet");
        return placed;
      },

      setHush: (v) => set((s) => ({ settings: { ...s.settings, hush: v } })),
      setClearSight: (v) => set((s) => ({ settings: { ...s.settings, clearSight: v } })),
      setLight: (v) => set((s) => ({ settings: { ...s.settings, light: v } })),
      markReachSeen: () => set((s) => ({ settings: { ...s.settings, seenReach: true } })),

      beginAgain: () =>
        set((s) => ({
          progress: emptyProgress(),
          judge: null,
          pendingRankUp: null,
          sessionStarted: false,
          settings: { ...s.settings, lastSeenRank: "wanderer", seenReach: false },
        })),

      enterJudge: (rank) => {
        const s = get();
        if (s.judge) return get().setJudgeRank(rank);
        set({
          judge: { saved: s.progress, savedRank: s.settings.lastSeenRank },
          progress: progressForRank(rank, s.progress),
          pendingRankUp: rank,
          settings: { ...s.settings, lastSeenRank: rank },
        });
      },

      setJudgeRank: (rank) => {
        const s = get();
        if (!s.judge) return;
        set({
          progress: progressForRank(rank, s.progress),
          pendingRankUp: rank,
          settings: { ...s.settings, lastSeenRank: rank },
        });
      },

      exitJudge: () => {
        const s = get();
        if (!s.judge) return;
        set({
          progress: s.judge.saved,
          judge: null,
          pendingRankUp: null,
          settings: { ...s.settings, lastSeenRank: s.judge.savedRank },
        });
      },

      consumeRankUp: () => set({ pendingRankUp: null }),

      replaceProgress: (next) => {
        const s = get();
        if (s.judge) return; // never sync while the Stair is in use
        const rank = computeRank(next);
        const up = rankIndex(rank) > rankIndex(s.settings.lastSeenRank);
        set({
          progress: next,
          ...(up ? { pendingRankUp: rank, settings: { ...s.settings, lastSeenRank: rank } } : {}),
        });
      },

      setCabinets: (cabinets) => set((s) => ({ progress: { ...s.progress, cabinets } })),
    }),
    {
      name: "lanthorn.memory.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ progress: s.progress, settings: s.settings, judge: s.judge }),
      // New fields arrive with defaults, so older memories keep working.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ArchiveState>;
        return {
          ...current,
          ...p,
          progress: { ...emptyProgress(), ...(p.progress ?? {}) },
          settings: { ...current.settings, ...(p.settings ?? {}) },
        };
      },
    },
  ),
);

/** The rank the visitor currently holds (judge mode included). */
export function useRank(): Rank {
  return useArchive((s) => computeRank(s.progress));
}

export const ALL_RANKS = RANKS;
