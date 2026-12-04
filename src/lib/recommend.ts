/**
 * The Gallery's recommender. Transparent scoring, no model, no generated text (docs/05).
 *
 * 1. Seeds: the visitor's strongest interests (exponential decay, so tastes drift and old ones fade),
 *    plus the stars they chose in the Constellation. A cold start falls back to the Chambers.
 * 2. Candidates: for each seed, the pages Wikipedia judges most alike (CirrusSearch morelike).
 * 3. Score: seed strength x rank in the seed's list, + novelty, + image, + curated, + kindled.
 *    Already read, hidden or already shown cards are dropped.
 * 4. Diversity: at most a few cards per seed on a page. About a fifth of every page is exploration:
 *    random illustrated pages and a star the visitor has not chosen. Never optimise for time on site.
 * Every card carries the reason it was offered.
 */

import { GALLERY, INTERESTS } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER } from "@/content/chambers";
import { GALLERY_SEARCH } from "@/content/strings";
import { findStar, STARS } from "@/content/constellation";
import { decayed, folioKey, type Progress } from "./ascent";
import { hashString, seeded } from "./rng";
import { getRandomCards, getRelatedCards, type Card } from "./wiki";

export type Reason =
  | { kind: "interest"; label: string }
  | { kind: "star"; label: string }
  | { kind: "chamber"; label: string }
  | { kind: "surprise" }
  | { kind: "watch"; label: string; handle: string }
  | { kind: "kept"; label: string; cabinetId: string }
  | { kind: "sought"; label: string }
  | { kind: "lore"; label: string };

export interface FeedCard extends Card {
  key: string;
  reason: Reason;
  sourceKey?: string;
  score: number;
  /** Rendered as a page excerpt rather than a picture. */
  textOnly: boolean;
}

interface Seed {
  key: string;
  title: string;
  weight: number;
  reason: Reason;
}

/** The visitor's seeds, strongest first. */
export function seedsFor(p: Progress, now = Date.now()): Seed[] {
  const seeds = new Map<string, Seed>();
  const starSeedKeys = new Map<string, { name: string; title: string }>();
  const dimmed = new Set(p.dimmedStars ?? []);
  const dimmedKeys = new Set<string>();
  for (const id of p.constellation) {
    const star = findStar(id, p.customStars);
    if (!star) continue;
    if (dimmed.has(id)) {
      star.seeds.forEach((t) => dimmedKeys.add(folioKey(t)));
      continue;
    }
    star.seeds.forEach((t) => starSeedKeys.set(folioKey(t), { name: star.name, title: t }));
  }
  for (const [key, iw] of Object.entries(p.interests)) {
    if (p.hidden.includes(key) || (dimmedKeys.has(key) && !starSeedKeys.has(key))) continue;
    const w = decayed(iw, now);
    if (w < 0.6) continue;
    const star = starSeedKeys.get(key);
    seeds.set(key, {
      key,
      title: iw.label,
      weight: w,
      reason: star ? { kind: "star", label: star.name } : { kind: "interest", label: iw.label },
    });
  }
  // Chosen stars always contribute, even before any reading.
  for (const [key, star] of starSeedKeys) {
    if (!seeds.has(key)) seeds.set(key, { key, title: star.title, weight: INTERESTS.signalWeights.star, reason: { kind: "star", label: star.name } });
  }
  // The visitor's own lores feed the Gallery gently, two seeds each.
  for (const lore of p.lores ?? []) {
    for (const f of lore.folios.slice(0, 2)) {
      const key = folioKey(f.title);
      if (!seeds.has(key) && !p.hidden.includes(key)) seeds.set(key, { key, title: f.title, weight: INTERESTS.signalWeights.star * 0.6, reason: { kind: "lore", label: lore.name } });
    }
  }
  if (seeds.size === 0) {
    // Cold start: the Chambers' own Folios.
    for (const id of CHAMBER_ORDER) {
      for (const f of CHAMBERS[id].folios.slice(0, 4)) {
        seeds.set(folioKey(f.title), { key: folioKey(f.title), title: f.title, weight: 1, reason: { kind: "chamber", label: f.title } });
      }
    }
  }
  return [...seeds.values()].sort((a, b) => b.weight - a.weight);
}

/** Choose this page's seeds: the strongest lead, the rest rotate so pages differ. */
function pickSeeds(all: Seed[], page: number, n: number): Seed[] {
  if (all.length <= n) return all;
  const head = all.slice(0, Math.min(6, all.length));
  const tail = all.slice(head.length);
  const rand = seeded(hashString(`page-${page}-${all[0].key}`));
  const picks: Seed[] = [];
  const pool = [...head];
  // Weighted draw from the strongest, without replacement.
  while (picks.length < n - 1 && pool.length) {
    const total = pool.reduce((s, x) => s + x.weight, 0);
    let r = rand() * total;
    const i = pool.findIndex((x) => (r -= x.weight) <= 0);
    picks.push(pool.splice(i < 0 ? 0 : i, 1)[0]);
  }
  // One from further down the list keeps old curiosities in view.
  const rest = [...pool, ...tail];
  if (rest.length) picks.push(rest[Math.floor(rand() * rest.length)]);
  return picks;
}

export async function buildFeedPage(p: Progress, page: number, shown: Set<string>): Promise<FeedCard[]> {
  const seeds = seedsFor(p);
  const chosen = pickSeeds(seeds, page, GALLERY.seedsPerPage);
  const maxWeight = Math.max(1, ...chosen.map((s) => s.weight));
  const read = new Set(Object.entries(p.folios).filter(([, f]) => f.read).map(([k]) => k));
  const hidden = new Set(p.hidden);
  const kindled = new Set(p.kindled);
  const sealed = new Set(p.sealed);
  const seedKeys = new Set(seeds.map((s) => s.key));

  const candidates = new Map<string, FeedCard>();
  const perSeed = new Map<string, number>();

  // All seeds and the exploration draws are fetched together (the card pool limits concurrency).
  const unchosen = STARS.filter((st) => !p.constellation.includes(st.id));
  const rand = seeded(hashString(`surprise-${page}-${Date.now() >> 16}`));
  const star = unchosen.length ? unchosen[Math.floor(rand() * unchosen.length)] : undefined;
  const [related, starCards, randoms] = await Promise.all([
    Promise.all(chosen.map((seed) => getRelatedCards(seed.title, GALLERY.relatedPerSeed).catch(() => [] as Card[]))),
    star ? getRelatedCards(star.seeds[Math.floor(rand() * star.seeds.length)], 8).catch(() => [] as Card[]) : Promise.resolve([] as Card[]),
    getRandomCards(GALLERY.surprisesPerPage).catch(() => [] as Card[]),
  ]);

  chosen.forEach((seed, si) => {
    related[si].forEach((c, i) => {
      const key = folioKey(c.title);
      if (shown.has(key) || hidden.has(key) || sealed.has(key) || read.has(key) || seedKeys.has(key)) return;
      const position = 1 - i / GALLERY.relatedPerSeed;
      const score =
        (seed.weight / maxWeight) * 2 * position +
        (c.thumb ? 0.6 : 0) +
        (p.folios[key] ? 0 : 0.4) +
        (kindled.has(key) ? 0.8 : 0);
      const prev = candidates.get(key);
      if (!prev || prev.score < score) {
        candidates.set(key, { ...c, key, reason: seed.reason, sourceKey: seed.key, score, textOnly: false });
      } else {
        prev.score += 0.3; // liked by more than one seed: a crossing of paths
      }
    });
  });

  // Rank, then cap how many come from any one seed.
  const ranked = [...candidates.values()].sort((a, b) => b.score - a.score);
  const surprises = GALLERY.surprisesPerPage;
  const out: FeedCard[] = [];
  for (const c of ranked) {
    if (out.length >= GALLERY.pageSize - surprises) break;
    const n = perSeed.get(c.sourceKey ?? "") ?? 0;
    if (n >= GALLERY.maxPerSeed) continue;
    perSeed.set(c.sourceKey ?? "", n + 1);
    out.push(c);
  }

  // Exploration: an unchosen star and a few random illustrated pages.
  const extra: FeedCard[] = [];
  const pick = starCards.find((c) => c.thumb && !shown.has(folioKey(c.title)) && !candidates.has(folioKey(c.title)));
  if (pick) extra.push({ ...pick, key: folioKey(pick.title), reason: { kind: "surprise" }, score: 0, textOnly: false });
  for (const c of randoms) {
    if (extra.length >= surprises) break;
    const key = folioKey(c.title);
    if (!shown.has(key) && !candidates.has(key)) extra.push({ ...c, key, reason: { kind: "surprise" }, score: 0, textOnly: false });
  }

  // Weave surprises through the page, not at its end.
  const page_ = [...out];
  extra.forEach((c, i) => page_.splice(Math.min(page_.length, 3 + i * 5), 0, c));

  // Some cards read as a page excerpt instead of a picture, for rhythm (and when there is no image).
  return page_.map((c, i) => ({
    ...c,
    textOnly: !c.thumb || (i % Math.round(1 / GALLERY.textCardShare) === 4 && c.excerpt.length > 90),
  }));
}

/** Why a card is here, in the Archive's voice. */
export function reasonLine(r: Reason): string {
  switch (r.kind) {
    case "interest":
      return `Because you lingered on ${r.label}`;
    case "star":
      return `Under ${r.label}`;
    case "chamber":
      return `From the Chambers`;
    case "surprise":
      return "A door from another room";
    case "watch":
      return `Kept by ${r.label}`;
    case "kept":
      return `From the cabinet “${r.label}”`;
    case "lore":
      return `From your lore “${r.label}”`;
    case "sought":
      return GALLERY_SEARCH.reason(r.label);
  }
}

/** The visitor's strongest interests for display (the Constellation chips). */
export function topInterests(p: Progress, n = 6): { key: string; label: string; weight: number }[] {
  return seedsFor(p)
    .filter((s) => s.reason.kind !== "chamber")
    .slice(0, n)
    .map((s) => ({ key: s.key, label: s.title, weight: s.weight }));
}

/* ---------------- what other visitors bring ---------------- */

export interface SharedItemLike {
  title: string;
  displayTitle: string;
  description: string | null;
  thumbSrc: string | null;
  thumbW: number | null;
  thumbH: number | null;
  cabinet: { id: string; name: string; owner: { handle: string; displayName: string } };
}

/**
 * Weave other visitors' cabinets into a page: people you keep watch over first, then the
 * Archive's shared shelves where they touch your interests. A few per page, never a flood.
 */
export function weaveShared(page: FeedCard[], p: Progress, watched: SharedItemLike[], kept: SharedItemLike[], shown: Set<string>): FeedCard[] {
  const read = new Set(Object.entries(p.folios).filter(([, f]) => f.read).map(([k]) => k));
  const interestKeys = new Set(Object.keys(p.interests));
  const toCard = (i: SharedItemLike, reason: Reason): FeedCard => ({
    title: i.title,
    displayTitle: i.displayTitle,
    description: i.description ?? undefined,
    excerpt: i.description ?? "",
    thumb: i.thumbSrc && i.thumbW && i.thumbH ? { src: i.thumbSrc, width: i.thumbW, height: i.thumbH } : undefined,
    key: folioKey(i.title),
    reason,
    score: 0,
    textOnly: !i.thumbSrc,
  });
  const taken = new Set(page.map((c) => c.key));
  const fresh = (i: SharedItemLike) => {
    const k = folioKey(i.title);
    return !shown.has(k) && !taken.has(k) && !read.has(k) && !p.hidden.includes(k) && !!i.thumbSrc;
  };
  const picks: FeedCard[] = [];
  for (const i of watched) {
    if (picks.length >= 3) break;
    if (!fresh(i)) continue;
    picks.push(toCard(i, { kind: "watch", label: i.cabinet.owner.displayName, handle: i.cabinet.owner.handle }));
    taken.add(folioKey(i.title));
  }
  const keptSorted = [...kept].sort((a, b) => Number(interestKeys.has(folioKey(b.title))) - Number(interestKeys.has(folioKey(a.title))));
  for (const i of keptSorted) {
    if (picks.length >= 5) break;
    if (!fresh(i)) continue;
    picks.push(toCard(i, { kind: "kept", label: i.cabinet.name, cabinetId: i.cabinet.id }));
    taken.add(folioKey(i.title));
  }
  const out = [...page];
  picks.forEach((c, n) => out.splice(Math.min(out.length, 1 + n * 4), 0, c));
  return out;
}
