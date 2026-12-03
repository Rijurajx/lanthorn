/**
 * Single config file for the Ascent. All values are starting points to tune by feel.
 * Source: docs/04-final-build-spec.md sections 3.5, 4, 5 and 10.
 */

export const RANKS = ["wanderer", "scribe", "acolyte", "warden", "keeper"] as const;
export type Rank = (typeof RANKS)[number];

export const RANK_LABEL: Record<Rank, string> = {
  wanderer: "Wanderer",
  scribe: "Scribe",
  acolyte: "Acolyte",
  warden: "Warden",
  keeper: "Keeper",
};

export const POINTS = {
  folioRead: 1, // after READ_AFTER_ACTIVE_SECONDS
  unfurl: 1,
  chamberFirstEntry: 3,
  whisperedDoor: 1,
  undervaultFolio: 2,
  marginalia: 2,
  returnDay: 4, // at most once per calendar day
  candlelightPerMinute: 1,
  candlelightMaxPerFolio: 5,
} as const;

export const THRESHOLDS: Record<
  Rank,
  { points: number; returnDays?: number; distinctDays?: number }
> = {
  wanderer: { points: 0 },
  scribe: { points: 8 },
  acolyte: { points: 25 },
  warden: { points: 60, returnDays: 1 },
  keeper: { points: 120, distinctDays: 3 },
};

export const TIMING = {
  readAfterActiveSeconds: 20,
  idlePauseSeconds: 20,
  lingerActiveSeconds: 40,
  reachIdleHintSeconds: 8,
  returningReachSeconds: 2,
  rankUpLineSeconds: 6,
  lanternWidenSeconds: 2,
  skeletonKeyGlintSeconds: 20,
} as const;

/** Lantern reach as a share of the screen, by rank. */
export const LANTERN_REACH: Record<Rank, number> = {
  wanderer: 0.18,
  scribe: 0.26,
  acolyte: 0.36,
  warden: 0.48,
  keeper: 0.6,
};

/** Share of Archive writing readable by rank. */
export const SCRIPT_READABLE: Record<Rank, number> = {
  wanderer: 0,
  scribe: 0.25,
  acolyte: 0.5,
  warden: 0.8,
  keeper: 1,
};

/** Lantern shrink per Undervault step (priority 2), with a floor. */
export const DEPTH = {
  shrinkPerStep: 0.04,
  minimumFactor: 0.55,
} as const;

export const LIMITS = {
  marginaliaChars: 280,
  lastLetterChars: 500,
  whisperedDoors: 3,
  chamberTags: 10,
  undervaultStepsAtAcolyte: 2,
} as const;

/** Whispered Doors scoring. Source: spec section 5. */
export const DOOR_SCORE = {
  neverSeen: 3,
  sharesWithLingered: 2,
  curated: 1,
} as const;

/** Interest model (docs/05). Half-life is in days of activity. */
export const INTERESTS = {
  halfLifeDays: 14,
  explorationShare: 0.2,
  signalWeights: {
    read: 1,
    unfurl: 1.5,
    ribbon: 2,
    cabinet: 3,
    candle: 1.5,
    linger: 2,
    search: 1,
    doorFollowed: 1,
    marginalia: 2.5,
    star: 4,
  },
  /** When a visitor seals a card from their Gallery, its source topic keeps this share of weight. */
  hideKeeps: 0.5,
} as const;

/** The Gallery (feed). */
export const GALLERY = {
  pageSize: 18,
  seedsPerPage: 4,
  relatedPerSeed: 14,
  maxPerSeed: 5,
  surprisesPerPage: 3,
  textCardShare: 0.18,
} as const;

/** Rank gating for the social layer. Proposal in docs/05, adjustable here. */
export const SOCIAL_MIN_RANK: Record<string, Rank> = {
  placeInCabinet: "wanderer",
  viewGallery: "wanderer",
  publishCabinet: "warden",
  keepWatch: "warden",
  leaveNote: "scribe",
  tend: "keeper",
  lastLetter: "keeper",
};

export const rankIndex = (r: Rank) => RANKS.indexOf(r);
export const rankAtLeast = (current: Rank, min: Rank) => rankIndex(current) >= rankIndex(min);
