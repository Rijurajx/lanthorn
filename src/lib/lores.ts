/**
 * Lores: a Chamber is a lore the Archive keeps; visitors may write their own. Both are shown
 * through one shape here, so walls, maps and the Study treat them alike.
 * Nothing is generated: a lore's Folios are titles chosen by the visitor (or offered by
 * Wikipedia's own "more like this" search when they ask the Archive to gather).
 */

import { CHAMBERS, CHAMBER_ORDER, type ChamberId } from "@/content/chambers";
import { LABELS } from "@/content/strings";
import type { Lore, LoreMood, Progress } from "./ascent";
import { bundledSummary } from "./wiki";
import { folioKey } from "./ascent";

export interface LoreView {
  id: string;
  name: string;
  about: string;
  tint: string;
  mood: LoreMood;
  folios: { title: string; line?: string }[];
  builtin: boolean;
  href: string;
}

/** Inks a visitor may give their lore. All hold 4.5:1 with parchment text on the dark room. */
export const LORE_INKS = [
  { id: "violet", value: "#4b3f7a", name: "Violet ink" },
  { id: "teal", value: "#2f5b5e", name: "Sea-green ink" },
  { id: "rust", value: "#7a3f24", name: "Rust ink" },
  { id: "moss", value: "#4a5a2a", name: "Moss ink" },
  { id: "indigo", value: "#31408c", name: "Indigo ink" },
  { id: "oxblood", value: "#6e2430", name: "Oxblood ink" },
] as const;

export const LORE_MOODS: LoreMood[] = ["mountains", "forest", "ruins", "sea", "stars", "city"];

const CHAMBER_MOOD: Record<ChamberId, LoreMood> = { veiled: "mountains", echoes: "forest", dust: "ruins" };

export function archiveLores(): LoreView[] {
  return CHAMBER_ORDER.map((id) => {
    const c = CHAMBERS[id];
    return {
      id,
      name: LABELS[c.label].text,
      about: c.theme,
      tint: c.tint,
      mood: CHAMBER_MOOD[id],
      folios: c.folios.map((f) => ({ title: bundledSummary(f.title)?.title ?? f.title, line: f.teaser })),
      builtin: true,
      href: `/chamber/${id}`,
    };
  });
}

export function ownLores(p: Progress): LoreView[] {
  return (p.lores ?? []).map(fromLore);
}

export function fromLore(l: Lore): LoreView {
  return { id: l.id, name: l.name, about: l.about, tint: l.tint, mood: l.mood, folios: l.folios, builtin: false, href: `/lore/${l.id}` };
}

export function allLores(p: Progress): LoreView[] {
  return [...archiveLores(), ...ownLores(p)];
}

export function loreProgress(l: LoreView, p: Progress): { read: number; total: number } {
  const read = l.folios.filter((f) => p.folios[folioKey(f.title)]?.read).length;
  return { read, total: l.folios.length };
}
