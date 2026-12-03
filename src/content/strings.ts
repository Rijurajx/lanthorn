/**
 * The single source of truth for all interface copy.
 * Source: docs/04-final-build-spec.md sections 2, 10 and 12.
 *
 * Labels have three parts:
 *  - text: the Lanthorn name (rendered in the Archive's script until resolved)
 *  - hint: the quiet plain-language hint beneath (omit for none)
 *  - tier: the rank at which the label resolves into plain letters
 *
 * Lines are things the Archive says. They are always plain text.
 * All copy is draft until Sayan rewrites it in his own voice.
 */

import type { Rank } from "@/config/archive";

export type Tier = Exclude<Rank, "wanderer">;

export interface Label {
  text: string;
  hint?: string;
  tier: Tier;
}

export const LABELS = {
  // Scribe tier
  folio: { text: "Folio", hint: "article", tier: "scribe" },
  unfurl: { text: "Unfurl", hint: "read on", tier: "scribe" },
  threshold: { text: "The Threshold", hint: "home", tier: "scribe" },
  scrying: { text: "Scrying", hint: "search", tier: "scribe" },
  chart: { text: "The Chart", hint: "map", tier: "scribe" },
  hush: { text: "Hush", hint: "sound", tier: "scribe" },
  study: { text: "The Study", hint: "profile", tier: "scribe" },
  takeTheLamp: { text: "Take the Lamp", hint: "sign in", tier: "scribe" },

  // Acolyte tier
  veiled: { text: "The Veiled Chamber", hint: "mysteries and the occult", tier: "acolyte" },
  echoes: { text: "The Hall of Echoes", hint: "myths and legends", tier: "acolyte" },
  dust: { text: "The Chamber of Dust", hint: "lost and forgotten history", tier: "acolyte" },
  marginalia: { text: "Marginalia", hint: "notes", tier: "acolyte" },
  ribbon: { text: "Ribbon", hint: "bookmark", tier: "acolyte" },
  ribbonRack: { text: "The Ribbon Rack", hint: "bookmarks", tier: "acolyte" },
  wander: { text: "The Wander", hint: "random", tier: "acolyte" },
  whisperedDoors: { text: "Whispered Doors", hint: "read next", tier: "acolyte" },
  cabinet: { text: "Cabinet", hint: "collection", tier: "acolyte" },
  gallery: { text: "The Gallery", hint: "discover", tier: "acolyte" },

  // Warden tier
  undervaults: { text: "The Undervaults", hint: "everything else", tier: "warden" },
  sealedFolio: { text: "Sealed Folio", hint: "locked", tier: "warden" },
  clearSight: { text: "Clear Sight", hint: "plain text", tier: "warden" },
  beginAgain: { text: "Begin Again", hint: "reset", tier: "warden" },
  colophon: { text: "The Colophon", hint: "credits", tier: "warden" },
  depth: { text: "Depth", hint: "depth", tier: "warden" },
  keepWatch: { text: "Keep Watch", hint: "follow", tier: "warden" },
  candle: { text: "Light a Candle", hint: "like", tier: "warden" },
  note: { text: "Leave a Note", hint: "comment", tier: "warden" },
  constellation: { text: "The Constellation", hint: "interests", tier: "warden" },

  // Keeper tier (everything else)
  archive: { text: "The Archive", tier: "keeper" },
  reach: { text: "Reach", hint: "reach", tier: "keeper" },
  opening: { text: "The Opening", hint: "summary", tier: "keeper" },
  plate: { text: "Plate", hint: "image", tier: "keeper" },
  trail: { text: "The Trail of Embers", hint: "history", tier: "keeper" },
  tending: { text: "Tending", hint: "highlight or hide", tier: "keeper" },
  kindle: { text: "Kindle", hint: "highlight", tier: "keeper" },
  seal: { text: "Seal", hint: "hide", tier: "keeper" },
  lastLetter: { text: "The Last Letter", hint: "write a letter", tier: "keeper" },
  skeletonKey: { text: "The Skeleton Key", tier: "keeper" },
  stair: { text: "The Stair", hint: "choose rank", tier: "keeper" },
  rite: { text: "The Rite of Ascent", hint: "tour", tier: "keeper" },
  ascent: { text: "The Ascent", tier: "keeper" },
} as const satisfies Record<string, Label>;

export type LabelKey = keyof typeof LABELS;

/** Things the Archive says. Always plain text. */
export const LINES = {
  arrivalFirst: "The lamp is lit. Come in.",
  returningWanderer: "You have been here before. The dust remembers.",
  returningScribePlus: "Back again. The pages kept your place.",
  rankUp: {
    scribe: "You read as one who means to stay.",
    acolyte: "There are doors here you have not tried.",
    warden: "Few come this deep. Take care with the dark, and with the light.",
    keeper: "The lamp is yours now. Keep it.",
  },
  enterUndervaults: "Beyond this point, the ink runs thin.",
  openChart: "This is what you have walked.",

  loadingFolio: "The page is being unrolled.",
  error: "This page will not open. Try once more, or turn back.",
  notFound: "The Archive holds no folio by that name.",
  offline: "The way is dark. Check your connection and try again.",
  scryingPlaceholder: "Ask, and the Archive will look.",
  scryingNothing: "Nothing answers to that name.",
  sealed: "This Folio lies in the Undervaults. Wander further to open the way.",
  marginaliaPrompt: "Write in the margin.",
  beginAgainConfirm: "Begin again? The Archive will forget the path you have walked.",
  beginAgainForget: "Forget",
  beginAgainStay: "Stay",
  memoryNotice: "This Archive keeps its memory only in your browser.",
  colophonIntro: "This Archive was made by hand, with the help of many others. Their names are here.",
  lockedChamber: "This door does not open for you yet.",
  unfurlLocked: "The rest of this page is not yet yours to read.",
  doorsEnd: "The path ends here. You may wander, or turn back.",
  offeredBecause: (topic: string) => `Offered because you lingered on ${topic}.`,
  surpriseDoor: "A door from another room.",
  retry: "Try once more",
  turnBack: "Turn back",
} as const;

/** The previous Keeper's letter, shown at the Keeper moment. Draft. */
export const FIRST_KEEPER_LETTER = [
  "To whoever comes after me,",
  "The lamp is lit. It has never gone out in my time, and I do not think it will in yours.",
  "I do not know what you are looking for. I did not either when I came. Read slowly. Leave something in the margins. When you are ready, write a letter, and trust the dark to carry it.",
  "Keep the light. Let others wander.",
  "The Keeper before you",
] as const;

export const ATTRIBUTION = {
  prefix: "From Wikipedia, the free encyclopedia",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;
