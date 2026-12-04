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
  lanternCarried: { text: "Carry the Lantern", hint: "flashlight on", tier: "scribe" },
  lanternHung: { text: "Hang the Lantern", hint: "even light", tier: "scribe" },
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
  keepersRoom: { text: "The Keeper's Room", hint: "the end of the journey", tier: "keeper" },
  rankWanderer: { text: "Wanderer", tier: "keeper" },
  rankScribe: { text: "Scribe", tier: "keeper" },
  rankAcolyte: { text: "Acolyte", tier: "keeper" },
  rankWarden: { text: "Warden", tier: "keeper" },
  rankKeeper: { text: "Keeper", tier: "keeper" },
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
  lockedChamberHow: "It opens when you become a Scribe. Read a few Folios in the Veiled Chamber, and it will.",
  lockedChamberGo: "Go to the Veiled Chamber",
  unfurlLocked: "The rest of this page is not yet yours to read.",
  doorsEnd: "The path ends here. You may wander, or turn back.",
  offeredBecause: (topic: string) => `Offered because you lingered on ${topic}.`,
  surpriseDoor: "A door from another room.",
  retry: "Try once more",
  turnBack: "Turn back",
} as const;

/** Judge mode: the Skeleton Key, the Stair and the Rite of Ascent. Draft. */
export const STAIR = {
  keyLine: "A key for those who must see the whole Archive in a little time.",
  intro: "Choose a step, and the Archive will treat you as one who has climbed that far. Your own path is kept safe.",
  begin: "Walk the Rite",
  pause: "Pause",
  resume: "Go on",
  stop: "Stop the Rite",
  exit: "Return the key",
  exitLine: "The key is back on the table. Your own path is as you left it.",
  collapse: "Fold the Stair",
  expand: "Unfold the Stair",
} as const;

/** Captions for the Rite of Ascent, about two minutes in five steps. Plain, in the Archive's voice. */
export const RITE = {
  wandererRoom: "A Wanderer arrives with almost nothing. One door is lit, the script cannot be read.",
  wandererFolio: "A Folio opens. Only its opening, for now.",
  scribeRoom: "The light grows. A few words resolve. All three doors open.",
  scribeTrail: "The path begins to leave Embers behind it.",
  acolyteFolio: "The Archive notices you. A Ribbon, a note in the margin, doors that whisper.",
  acolyteGate: "The first gate to the Undervaults. The ink runs thin beyond it.",
  wardenChart: "The Chart inks itself with the places you have walked.",
  wardenScrying: "Scrying now reaches every page the Archive keeps.",
  keeperRoom: "The Archive speaks plainly, for the first time. The lamp is passed to you.",
  done: "That is the Ascent. The Stair stays with you, to wander as you like.",
} as const;

export const SCRYING = {
  heading: "Ask, and the Archive will look.",
  inChambers: "In the Chambers",
  beyond: "Beyond them",
  hint: "Names of people, places, creatures, books.",
  searching: "The Archive is looking.",
} as const;

export const MARGINALIA = {
  write: "Write in the margin",
  save: "Keep it",
  cancel: "Leave it",
  edit: "Change it",
  remove: "Erase it",
  placeholder: "A thought, for you alone",
  private: "Only you will see this.",
} as const;

export const CHART = {
  title: "The Chart",
  inkEnds: "the ink ends here",
  threshold: "The Threshold",
  pencilNote: "Your Chart is in pencil. It will be inked when the Archive trusts you with the deep places.",
  folioCount: (read: number, total: number) => `${read} of ${total} Folios read`,
  enter: "Enter",
  undervaults: (n: number) => `${n} ${n === 1 ? "Folio" : "Folios"} read in the Undervaults`,
} as const;

export const RIBBONS = {
  empty: "No Ribbons yet. Mark a Folio from Acolyte onward and it will hang here.",
  intro: "The Folios you marked, hanging where you left them.",
  remove: "Untie",
} as const;

export const TENDING = {
  kindle: "Kindle",
  kindled: "Kindled",
  seal: "Seal",
  sealed: "Sealed",
  note: "As Keeper, you may kindle a Folio so it is offered first, or seal it from the doors.",
} as const;

/** The Keeper's Room: the closing moment. Draft, for Sayan to rewrite. */
export const KEEPER_ROOM = {
  plain: [
    "You came in with almost nothing, and you kept going.",
    "I do not speak plainly to many. I am speaking plainly to you.",
    "The lamp has passed through many hands before yours. It is yours now. Keep it lit, and let others wander.",
  ],
  fromBefore: "A letter was left for you",
  yours: "Your Last Letter",
  yoursHint: "For the Keeper who comes after you.",
  placeholder: "To whoever comes after me,",
  keep: "Seal the letter",
  kept: "Your letter is sealed.",
  carriedSigned: "The dark will carry it to the next Keeper.",
  carriedDelivered: "It has found the next Keeper.",
  carriedGuest: "It stays in this browser. Take the lamp, and the dark will carry it to the next Keeper.",
  notYet: "This room is kept for Keepers. Climb on, and it will open.",
  previousKeeper: "The Keeper before you",
} as const;

export const COLOPHON = {
  title: "The Colophon",
  madeBy: "Made for Kiroween 2026 by Sayan (vision and design) and Rijuraj (engineering).",
  sources: "The words",
  sourcesBody:
    "Every Folio is Wikipedia's own text, shared under the Creative Commons Attribution-ShareAlike 4.0 licence, with a link to the original on each page. The Archive keeps nothing of Wikipedia's that it does not credit.",
  plates: "The Plates",
  platesBody: "Images come from Wikimedia Commons. Each carries its own licence, credited on its Plate. The Plates of the curated Chambers:",
  type: "The type",
  sound: "The sound",
  soundBody: "Every sound is made in your browser as you listen, from oscillators and noise. No recordings, no film music, nothing to license.",
  art: "The art",
  artBody: "The round room, the banners, the Chart and every mark are drawn in code, in the spirit of old engravings. No stock images, no film stills.",
  tools: "The tools",
  memoryGuest: "This Archive keeps its memory only in your browser.",
  memorySigned: "You have taken the lamp: your memory is carried to your account so the Archive knows you anywhere. Begin Again forgets it here.",
  noAi: "Nothing here is written by a machine. Every line the Archive speaks was written by hand.",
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

/**
 * Taking the lamp (accounts). Draft copy for Sayan to rewrite. Each in-world heading has a plain
 * hint beneath; field labels stay plain, because usability comes before mood.
 */
export const AUTH = {
  title: "Take the Lamp",
  intro: "The Archive will know you on any device, and your Cabinets may be seen by other visitors.",
  tabs: {
    signIn: { text: "Take up your lamp", hint: "Sign in" },
    signUp: { text: "Ask for a lamp", hint: "Sign up" },
  },
  forgotTitle: { text: "A lost password", hint: "Reset password" },
  resetTitle: { text: "A new password", hint: "Choose a new password" },
  fields: {
    identifier: "Username or email",
    username: "Username",
    email: "Email",
    password: "Password",
    confirm: "Confirm password",
    newPassword: "New password",
  },
  placeholders: {
    identifier: "name or your@address",
    username: "lowercase, numbers, dashes",
    email: "your@address",
  },
  usernameFree: "That name is free.",
  usernameTaken: "That name is already carried by someone.",
  passwordRule: "At least 8 characters.",
  mismatch: "The two passwords do not match.",
  show: "Show password",
  hide: "Hide password",
  submitSignIn: "Take up the lamp",
  submitSignUp: "Send the letter",
  submitForgot: "Send me a letter",
  submitReset: "Keep this password",
  working: "A moment…",
  or: "or",
  google: "Continue with Google",
  googleFailed: "That door is not open yet. Use your email instead.",
  forgotLink: "Lost your password?",
  back: "Back to sign in",
  sentSignUpTitle: "A letter is on its way to",
  sentSignUp: "Follow it to light your lamp. If it does not come, look among your other letters.",
  sentForgot: "If an account carries that name, a letter is on its way with a way back in.",
  resetDone: "Your new password is kept. The lamp is yours.",
  resetNoSession: "This letter has gone cold. Ask for another one.",
  linkFailed: "That letter had already been opened, or it has gone cold. Try again.",
  close: "Close",
  wander: "You may always wander without it.",
  fallbackError: "The letter would not go. Try once more.",
} as const;

/** The Gallery's own search. Draft copy for Sayan. */
export const GALLERY_SEARCH = {
  label: "Search the Gallery",
  placeholder: "Seek a name among the Plates…",
  submit: "Seek",
  clear: "Return to your Gallery",
  resultsFor: (q: string) => `Plates for “${q}”`,
  none: (q: string) => `Nothing answers to “${q}” yet. Try another name.`,
  reason: (q: string) => `You sought “${q}”`,
} as const;

/** Tooltips on the quiet actions over every Gallery card. Draft copy for Sayan. */
export const CARD_ACTIONS = {
  candle: { text: "Light a candle", hint: "Mark it as loved" },
  candleOut: { text: "Put out the candle", hint: "Unmark it" },
  cabinet: { text: "Place in a Cabinet", hint: "Save it to a collection" },
  cabinetPlaced: { text: "In a Cabinet", hint: "Saved. Choose another collection" },
  seal: { text: "Seal from my Gallery", hint: "Show me fewer like this" },
} as const;

/* ---------------- Modular lores, stars, Study hub, homepage (draft copy for Sayan) ---------------- */

export const PICKER = {
  label: "Folios",
  placeholder: "Type a name: Lighthouse, Baobab, Clipper…",
  full: "This is as many as it can hold.",
  remove: (t: string) => `Let ${t} go`,
} as const;

export const STAR_MAKER = {
  title: "Make a star",
  hint: "a genre of your own",
  name: "Its name",
  namePlaceholder: "The Lighthouse",
  about: "What it stands for (plain words)",
  aboutPlaceholder: "lighthouses and coasts",
  seedsLabel: "Folios it shines on",
  needOne: "Give it a name and at least one Folio.",
  submit: "Set it in the sky",
  remove: "Unmake this star",
} as const;

export const CONSTELLATION = {
  title: "The Constellation",
  first: "What draws your eye? Choose three stars, or more, from any house.",
  editing: "Your stars, as you left them. Change them as you like.",
  chosen: (n: number) => `${n} ${n === 1 ? "star" : "stars"} chosen.`,
  more: (n: number) => `Choose ${n} more.`,
  later: "Not now",
  leave: "Leave them",
  settle: "Let the stars settle",
  houseCount: (n: number) => (n ? `${n} chosen` : ""),
  ownEmpty: "No stars of your own yet. Make one: name it, then choose the Folios it shines on.",
} as const;

export const GALLERY_STARS = {
  label: "Your stars",
  lit: "Lit: shaping your Gallery. Click to dim.",
  dimmed: "Dimmed: kept, but quiet. Click to light.",
  add: "Add a star",
  addHint: "choose or make a genre",
  manage: "All stars",
  interests: "Lately you have lingered on",
  noneLit: "Every star is dimmed. Your Gallery follows what you read.",
} as const;

export const LORES = {
  index: { text: "The Lores", hint: "your own chambers" },
  intro: "Every Chamber is a lore: a handful of Folios that belong together. The Archive keeps three. Write your own, and it will have a wall, a door and a map of its own.",
  archiveLores: "Kept by the Archive",
  yourLores: "Written by you",
  none: "You have not written a lore yet.",
  write: "Write a lore",
  writeHint: "make a chamber",
  edit: "Amend this lore",
  delete: "Burn this lore",
  deleteConfirm: "Burn it? Its wall and its map will be gone. The Folios themselves stay in the Archive.",
  keep: "Keep it",
  burn: "Burn it",
  name: "Name of the lore",
  namePlaceholder: "The Lighthouse Keepers",
  about: "What it gathers (one plain line)",
  aboutPlaceholder: "lighthouses, coasts and the people who kept them",
  ink: "Its ink",
  mood: "How its map is drawn",
  folios: "Its Folios",
  fromStar: "Begin from a star",
  gather: "Let the Archive gather more",
  gatherHint: "Folios Wikipedia judges alike",
  gathering: "Gathering…",
  needMore: (n: number) => `Choose ${n} more ${n === 1 ? "Folio" : "Folios"} (at least 3).`,
  save: "Bind the lore",
  saveEdit: "Keep the changes",
  cancel: "Leave it",
  openMap: "Its map",
  openWall: "Its wall",
  folioCount: (n: number) => `${n} ${n === 1 ? "Folio" : "Folios"}`,
  read: (r: number, n: number) => `${r} of ${n} read`,
  missing: "This lore is not in this browser. Perhaps it was burned, or written on another device without the lamp.",
  back: "All lores",
  moods: {
    mountains: "Mountains",
    forest: "Forest",
    ruins: "Ruins",
    sea: "Sea",
    stars: "Stars",
    city: "City",
  },
} as const;

export const CHART_MAPS = {
  label: "Which map",
  archive: "The Archive",
  archiveHint: "the three Chambers",
  empty: "This lore has no places yet. Add Folios to it, and the map will draw them.",
  placeRead: "walked",
  placeUnread: "not yet walked",
  makeLore: "Write a lore to draw a new map",
} as const;

export const STUDY_HUB = {
  nav: "In the Study",
  sections: {
    lamp: "Your lamp",
    settings: "Your lantern and voice",
    stars: "Your stars",
    lores: "Your lores",
    maps: "Your maps",
    cabinets: "Cabinets",
    ribbons: "Ribbons",
    candles: "Candles",
    trail: "Trail of Embers",
  },
  statFolios: "Folios read",
  statMinutes: "minutes by candlelight",
  statDays: "days in the Archive",
  statLores: "lores written",
  toNext: (rank: string) => `On the way to ${rank}`,
  atTop: "The lamp is yours. There is no higher step.",
  settingsHelp: {
    light: "The flashlight follows your cursor. Hang the lantern for even light everywhere.",
    hush: "All sound, off or on.",
    clearSight: "Plain text everywhere, no script.",
    beginAgain: "Forget this path and start at the Reach.",
  },
  ribbonsEmpty: "No Ribbons yet. Tie one on a Folio to find it again.",
  ribbonsOpen: "Open the Ribbon Rack",
  candlesEmpty: "No candles lit yet. Light one on any card in the Gallery.",
  mapsHelp: "Every lore has a map. Open one to see where you have walked.",
  trailEmpty: "Your path has not yet left a mark.",
} as const;

export const PLACARD = {
  kicker: "An archive kept by lamplight",
  title: "Read Wikipedia as a place, not a page.",
  body: "Walk into Chambers of curated Folios, follow the doors that whisper between them, and the Archive slowly opens as you go. It remembers you in this browser. No account needed.",
  steps: [
    { title: "Enter a Chamber", text: "Ten Folios on a wall. Read one to begin." },
    { title: "Open the Gallery", text: "A wall of Plates, shaped by your stars." },
    { title: "Write a lore", text: "Your own chamber, with its own map." },
  ],
  ctaChamber: "Enter the Veiled Chamber",
  ctaGallery: "Open the Gallery",
  ctaLore: "Write a lore",
  ctaLamp: "Take the Lamp",
  ctaStudy: "Your Study",
  fold: "Fold the placard",
  unfold: "What is this place?",
  doorsHint: "or walk to a door in the room",
} as const;
