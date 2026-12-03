/**
 * Whispered Doors (docs/04 section 5): help someone wander well, never keep them on the site.
 * 1. Outgoing main-namespace links of the current Folio (up to about 50).
 * 2. Drop read Folios, lists, disambiguation and meta pages, sealed Folios, doors already walked.
 * 3. Score: +3 never seen, +2 linked from a Folio the visitor lingered on, +1 curated. Kindled first.
 * 4. Offer the top two, plus one surprise from a different Chamber's curated list.
 * 5. If nothing remains, offer The Wander.
 */

import { DOOR_SCORE, LIMITS, TIMING } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER, chamberOf, type ChamberId } from "@/content/chambers";
import { folioKey, type Progress } from "./ascent";
import { hashString, seeded } from "./rng";
import { bundledSummary, getLinks } from "./wiki";

export interface Door {
  title: string;
  /** Depth of the Folio behind the door. Curated Folios are always depth 0. */
  depth: number;
  surprise: boolean;
  curated: boolean;
  kindled: boolean;
}

const KINDLED_BONUS = 4;
const MAX_LINGERED = 2;

export async function whisperedDoors(current: string, depth: number, p: Progress): Promise<Door[]> {
  const here = folioKey(current);
  const read = new Set(Object.entries(p.folios).filter(([, f]) => f.read).map(([k]) => k));
  const walked = new Set(p.doorsWalked);
  const sealed = new Set(p.sealed);
  const kindled = new Set(p.kindled);

  const links = await getLinks(current, 50).catch(() => [] as string[]);

  // Links from up to two Folios the visitor lingered on (cached, so usually free).
  const lingered = Object.values(p.folios)
    .filter((f) => f.activeSeconds >= TIMING.lingerActiveSeconds && folioKey(f.title) !== here)
    .sort((a, b) => b.lastSeen - a.lastSeen)
    .slice(0, MAX_LINGERED);
  const lingerLinks = new Set<string>();
  for (const f of lingered) {
    const l = await getLinks(f.title, 50).catch(() => [] as string[]);
    l.forEach((t) => lingerLinks.add(folioKey(t)));
  }

  const scored = links
    .map((title) => ({ title, key: folioKey(title) }))
    .filter(({ key }) => key !== here && !read.has(key) && !walked.has(key) && !sealed.has(key))
    .map(({ title, key }) => {
      const curated = !!chamberOf(title);
      const seen = !!p.folios[key];
      const score =
        (seen ? 0 : DOOR_SCORE.neverSeen) +
        (lingerLinks.has(key) ? DOOR_SCORE.sharesWithLingered : 0) +
        (curated ? DOOR_SCORE.curated : 0) +
        (kindled.has(key) ? KINDLED_BONUS : 0);
      return { title, key, curated, score };
    });

  // Stable order for ties so the same Folio shows the same doors on a return.
  const rand = seeded(hashString(here));
  const jitter = new Map(scored.map((s) => [s.key, rand()]));
  scored.sort((a, b) => b.score - a.score || jitter.get(a.key)! - jitter.get(b.key)!);

  const doors: Door[] = scored.slice(0, LIMITS.whisperedDoors - 1).map((s) => ({
    title: s.title,
    depth: s.curated ? 0 : depth + 1,
    surprise: false,
    curated: s.curated,
    kindled: kindled.has(s.key),
  }));

  // One surprise from a different Chamber's curated list.
  const homeChamber: ChamberId | undefined = chamberOf(current);
  const others = CHAMBER_ORDER.filter((id) => id !== homeChamber);
  const taken = new Set(doors.map((d) => folioKey(d.title)));
  for (const id of others.sort(() => rand() - 0.5)) {
    const pick = CHAMBERS[id].folios
      .map((f) => bundledSummary(f.title)?.title ?? f.title)
      .filter((t) => {
        const k = folioKey(t);
        return k !== here && !read.has(k) && !walked.has(k) && !sealed.has(k) && !taken.has(k);
      })
      .sort(() => rand() - 0.5)[0];
    if (pick) {
      doors.push({ title: pick, depth: 0, surprise: true, curated: true, kindled: kindled.has(folioKey(pick)) });
      break;
    }
  }

  // Fill to three from the scored list if the surprise could not be found.
  for (const s of scored) {
    if (doors.length >= LIMITS.whisperedDoors) break;
    if (taken.has(s.key) || doors.some((d) => folioKey(d.title) === s.key)) continue;
    doors.push({ title: s.title, depth: s.curated ? 0 : depth + 1, surprise: false, curated: s.curated, kindled: kindled.has(s.key) });
  }
  return doors.slice(0, LIMITS.whisperedDoors);
}
