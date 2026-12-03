/**
 * The three Chambers and their curated Folios.
 * Source: docs/04-final-build-spec.md sections 2 and 7.
 * Teasers are drafts written in the Archive's voice. Sayan to rewrite.
 */

import type { LabelKey } from "./strings";

export type ChamberId = "veiled" | "echoes" | "dust";

export interface CuratedFolio {
  /** Wikipedia title as requested. The bundle script stores the canonical title. */
  title: string;
  teaser: string;
}

export interface Chamber {
  id: ChamberId;
  label: LabelKey;
  theme: string;
  /** Tint used for the banner, tags and the Chart region. */
  tint: string;
  chartMood: string;
  folios: CuratedFolio[];
}

export const CHAMBERS: Record<ChamberId, Chamber> = {
  veiled: {
    id: "veiled",
    label: "veiled",
    theme: "Occult, alchemy, hidden knowledge",
    tint: "#4b3f7a",
    chartMood: "mountains",
    folios: [
      { title: "Alchemy", teaser: "The patient art of turning one thing into another." },
      { title: "Philosopher's stone", teaser: "Sought for centuries. Found, they say, by no one." },
      { title: "Hermeticism", teaser: "As above, so below. The rest is commentary." },
      { title: "Emerald Tablet", teaser: "A short text that outlived every hand that copied it." },
      { title: "Tarot", teaser: "A deck of cards that learned to tell fortunes." },
      { title: "Grimoire", teaser: "Books of spells, kept closed for good reason." },
      { title: "John Dee", teaser: "A queen's adviser who spoke, he said, with angels." },
      { title: "Voynich manuscript", teaser: "A book no one has read. Not yet." },
      { title: "Rosicrucianism", teaser: "A brotherhood that may never have existed." },
      { title: "Paracelsus", teaser: "A physician who burned the old books in public." },
    ],
  },
  echoes: {
    id: "echoes",
    label: "echoes",
    theme: "Myth, legend, creatures",
    tint: "#3f5866",
    chartMood: "wooded coast",
    folios: [
      { title: "Yggdrasil", teaser: "A tree that holds up nine worlds." },
      { title: "Ragnarök", teaser: "The end of the gods, told by those who stayed." },
      { title: "Epic of Gilgamesh", teaser: "The oldest story of a king who feared to die." },
      { title: "Orpheus", teaser: "He sang his way into the dark, and looked back." },
      { title: "Baba Yaga", teaser: "A hut on hen's legs, at the edge of the wood." },
      { title: "Kitsune", teaser: "The fox grows a new tail with every hundred years." },
      { title: "Selkie", teaser: "Seals who shed their skins on lonely shores." },
      { title: "Banshee", teaser: "A keening heard the night before a death." },
      { title: "Mahabharata", teaser: "A war, a family, and the longest poem ever told." },
      { title: "Nāga", teaser: "Serpent kings beneath the rivers." },
    ],
  },
  dust: {
    id: "dust",
    label: "dust",
    theme: "Lost and forgotten history",
    tint: "#7a5a36",
    chartMood: "plains and ruins",
    folios: [
      { title: "Library of Alexandria", teaser: "The library the world still mourns." },
      { title: "Nalanda", teaser: "A university that burned for three months." },
      { title: "Pompeii", teaser: "A city stopped in a single afternoon." },
      { title: "Göbekli Tepe", teaser: "Temples raised before the first fields were sown." },
      { title: "Mohenjo-daro", teaser: "A great city whose writing no one can read." },
      { title: "Antikythera mechanism", teaser: "Bronze gears that knew the motions of the sky." },
      { title: "Roanoke Colony", teaser: "A colony gone, and one word carved on a post." },
      { title: "Bronze Age collapse", teaser: "When every great kingdom fell at once." },
      { title: "Rongorongo", teaser: "Wooden tablets in a script that keeps its silence." },
      { title: "Linear A", teaser: "The writing of a people whose language is lost." },
    ],
  },
};

export const CHAMBER_ORDER: ChamberId[] = ["veiled", "echoes", "dust"];

/** Which Chamber a curated title belongs to (by requested or canonical title). */
const curatedIndex = new Map<string, ChamberId>();
for (const id of CHAMBER_ORDER) {
  for (const f of CHAMBERS[id].folios) curatedIndex.set(normalizeTitle(f.title), id);
}

export function normalizeTitle(title: string): string {
  return title.replace(/_/g, " ").trim().toLowerCase();
}

export function chamberOf(title: string): ChamberId | undefined {
  return curatedIndex.get(normalizeTitle(title));
}

export function registerCanonical(requested: string, canonical: string) {
  const id = curatedIndex.get(normalizeTitle(requested));
  if (id) curatedIndex.set(normalizeTitle(canonical), id);
}

export function teaserFor(title: string): string | undefined {
  const id = chamberOf(title);
  if (!id) return undefined;
  return CHAMBERS[id].folios.find((f) => normalizeTitle(f.title) === normalizeTitle(title))?.teaser;
}
