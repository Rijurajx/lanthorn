/**
 * Wikipedia data layer (docs/04 section 8).
 * - Api-User-Agent on every request (User-Agent cannot be set from browser JS).
 * - Requests run in series through one queue.
 * - Results are cached in memory and in localStorage. Curated Folios fall back to a bundled snapshot.
 */

import curated from "@/content/curated.json";
import { normalizeTitle, registerCanonical } from "@/content/chambers";

const API_USER_AGENT = "Lanthorn/0.1 (https://github.com/Rijurajx/lanthorn; Kiroween hackathon project)";
const REST = "https://en.wikipedia.org/api/rest_v1";
const ACTION = "https://en.wikipedia.org/w/api.php";
const CACHE_PREFIX = "lanthorn.wiki.v1:";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface PlateImage {
  src: string;
  width: number;
  height: number;
  file?: string;
  artist?: string;
  license?: string;
  licenseUrl?: string;
  descriptionUrl?: string;
}

export interface FolioSummary {
  title: string;
  displayTitle: string;
  description?: string;
  extract: string;
  thumbnail?: PlateImage;
  original?: PlateImage;
  pageUrl: string;
  kind: "standard" | "disambiguation" | "other";
}

export interface SearchHit {
  title: string;
  snippet: string;
  description?: string;
}

export class WikiError extends Error {
  constructor(
    public kind: "not-found" | "offline" | "failed",
    message?: string,
  ) {
    super(message ?? kind);
  }
}

/** Wikipedia display titles can carry HTML and entities; the Archive shows plain words. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

interface CuratedEntry {
  requested: string;
  summary: FolioSummary;
  intro: string[];
}
const BUNDLE = curated as unknown as Record<string, CuratedEntry>;

// Teach the Chamber index about canonical titles from the bundle.
for (const entry of Object.values(BUNDLE)) {
  entry.summary.displayTitle = plainText(entry.summary.displayTitle);
  registerCanonical(entry.requested, entry.summary.title);
}

function bundleFor(title: string): CuratedEntry | undefined {
  const key = normalizeTitle(title);
  return Object.values(BUNDLE).find(
    (e) => normalizeTitle(e.requested) === key || normalizeTitle(e.summary.title) === key,
  );
}

/* ---------------- cache ---------------- */

const memory = new Map<string, unknown>();

function cacheGet<T>(key: string): T | undefined {
  if (memory.has(key)) return memory.get(key) as T;
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return undefined;
    const { at, value } = JSON.parse(raw) as { at: number; value: T };
    if (Date.now() - at > CACHE_TTL_MS) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return undefined;
    }
    memory.set(key, value);
    return value;
  } catch {
    return undefined;
  }
}

function cacheSet<T>(key: string, value: T) {
  memory.set(key, value);
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // Storage full: evict our own oldest entries, then give up quietly.
    try {
      const ours = Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX));
      ours.slice(0, Math.ceil(ours.length / 3)).forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
  }
}

/* ---------------- serial queue ---------------- */

let queue: Promise<unknown> = Promise.resolve();
const inflight = new Map<string, Promise<unknown>>();

function serial<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing as Promise<T>;
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  inflight.set(key, run);
  run.finally(() => inflight.delete(key));
  return run;
}

/**
 * The Gallery needs a page of cards quickly, so card queries use a small pool (at most three
 * at once) instead of the single queue. Still gentle on Wikimedia, and every result is cached.
 */
const POOL_SIZE = 3;
let active = 0;
const waiting: (() => void)[] = [];

function pooled<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing as Promise<T>;
  const run = new Promise<T>((resolve, reject) => {
    const start = () => {
      active++;
      task()
        .then(resolve, reject)
        .finally(() => {
          active--;
          waiting.shift()?.();
        });
    };
    if (active < POOL_SIZE) start();
    else waiting.push(start);
  });
  inflight.set(key, run);
  run.finally(() => inflight.delete(key)).catch(() => undefined);
  return run;
}

async function getJSON<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { headers: { "Api-User-Agent": API_USER_AGENT, Accept: "application/json" } });
  } catch {
    throw new WikiError(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "failed");
  }
  if (res.status === 404) throw new WikiError("not-found");
  if (!res.ok) throw new WikiError("failed", `HTTP ${res.status}`);
  return (await res.json()) as T;
}

function action(params: Record<string, string | number>): string {
  const q = new URLSearchParams({ format: "json", formatversion: "2", origin: "*" });
  for (const [k, v] of Object.entries(params)) q.set(k, String(v));
  return `${ACTION}?${q.toString()}`;
}

/* ---------------- mappers ---------------- */

interface RestSummary {
  title: string;
  displaytitle?: string;
  description?: string;
  extract?: string;
  type?: string;
  thumbnail?: { source: string; width: number; height: number };
  originalimage?: { source: string; width: number; height: number };
  content_urls?: { desktop?: { page?: string } };
}

export function mapSummary(r: RestSummary): FolioSummary {
  return {
    title: r.title,
    displayTitle: plainText(r.displaytitle ?? r.title),
    description: r.description,
    extract: r.extract ?? "",
    thumbnail: r.thumbnail && { src: r.thumbnail.source, width: r.thumbnail.width, height: r.thumbnail.height },
    original: r.originalimage && {
      src: r.originalimage.source,
      width: r.originalimage.width,
      height: r.originalimage.height,
    },
    pageUrl: r.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(r.title.replace(/ /g, "_"))}`,
    kind: r.type === "disambiguation" ? "disambiguation" : r.type === "standard" ? "standard" : "other",
  };
}

/* ---------------- public API ---------------- */

/** Curated Folios answer instantly from the bundle (no request, nothing to fail during a demo). */
export function bundledSummary(title: string): FolioSummary | undefined {
  return bundleFor(title)?.summary;
}

export async function getSummary(title: string): Promise<FolioSummary> {
  const bundled = bundleFor(title);
  if (bundled) return bundled.summary;
  const key = `summary:${normalizeTitle(title)}`;
  const hit = cacheGet<FolioSummary>(key);
  if (hit) return hit;
  try {
    const value = await serial(key, async () =>
      mapSummary(
        await getJSON<RestSummary>(`${REST}/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`),
      ),
    );
    cacheSet(key, value);
    return value;
  } catch (e) {
    const b = bundleFor(title);
    if (b) return b.summary;
    throw e;
  }
}

/** The full introduction as plain paragraphs (Unfurl). */
export async function getIntro(title: string): Promise<string[]> {
  const bundled = bundleFor(title);
  if (bundled?.intro.length) return bundled.intro;
  const key = `intro:${normalizeTitle(title)}`;
  const hit = cacheGet<string[]>(key);
  if (hit) return hit;
  try {
    const value = await serial(key, async () => {
      const data = await getJSON<{ query?: { pages?: { extract?: string; missing?: boolean }[] } }>(
        action({ action: "query", prop: "extracts", exintro: 1, explaintext: 1, redirects: 1, titles: title }),
      );
      const page = data.query?.pages?.[0];
      if (!page || page.missing) throw new WikiError("not-found");
      return splitParagraphs(page.extract ?? "");
    });
    cacheSet(key, value);
    return value;
  } catch (e) {
    const b = bundleFor(title);
    if (b?.intro.length) return b.intro;
    throw e;
  }
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !/^=+.*=+$/.test(p));
}

const META_PREFIX = /^(List of|Lists of|Index of|Outline of|Glossary of|Timeline of)\b/i;

/** Outgoing main-namespace links (Whispered Doors candidates). */
export async function getLinks(title: string, limit = 50): Promise<string[]> {
  const key = `links:${normalizeTitle(title)}`;
  const hit = cacheGet<string[]>(key);
  if (hit) return hit;
  const value = await serial(key, async () => {
    const data = await getJSON<{ query?: { pages?: { links?: { title: string }[] }[] } }>(
      action({ action: "query", prop: "links", plnamespace: 0, pllimit: limit, redirects: 1, titles: title }),
    );
    return (data.query?.pages?.[0]?.links ?? [])
      .map((l) => l.title)
      .filter((t) => !META_PREFIX.test(t) && !/\(disambiguation\)$/i.test(t));
  });
  cacheSet(key, value);
  return value;
}

/** Visible (non-hidden) categories, used as interest topics. */
export async function getCategories(title: string): Promise<string[]> {
  const key = `cats:${normalizeTitle(title)}`;
  const hit = cacheGet<string[]>(key);
  if (hit) return hit;
  const value = await serial(key, async () => {
    const data = await getJSON<{ query?: { pages?: { categories?: { title: string }[] }[] } }>(
      action({ action: "query", prop: "categories", clshow: "!hidden", cllimit: 30, redirects: 1, titles: title }),
    );
    return (data.query?.pages?.[0]?.categories ?? [])
      .map((c) => c.title.replace(/^Category:/, ""))
      .filter((c) => !/(articles|pages|wikipedia|cs1|webarchive|wikidata|stub)/i.test(c));
  });
  cacheSet(key, value);
  return value;
}

export async function search(query: string, limit = 10): Promise<SearchHit[]> {
  const q = query.trim();
  if (!q) return [];
  const key = `search:${q.toLowerCase()}`;
  const hit = cacheGet<SearchHit[]>(key);
  if (hit) return hit;
  const value = await serial(key, async () => {
    const data = await getJSON<{
      query?: { search?: { title: string; snippet: string }[] };
    }>(action({ action: "query", list: "search", srsearch: q, srlimit: limit, srnamespace: 0, srprop: "snippet" }));
    return (data.query?.search ?? []).map((s) => ({
      title: s.title,
      snippet: s.snippet.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#039;/g, "'"),
    }));
  });
  cacheSet(key, value);
  return value;
}

export async function randomTitle(): Promise<string> {
  const data = await serial(`random:${Date.now()}`, () =>
    getJSON<{ query?: { random?: { title: string }[] } }>(action({ action: "query", list: "random", rnnamespace: 0, rnlimit: 1 })),
  );
  const t = data.query?.random?.[0]?.title;
  if (!t) throw new WikiError("failed");
  return t;
}

/** Image credit for the Colophon and the Plate caption. */
/** Commons credit HTML often repeats the name inside hidden licence spans. */
export function cleanCredit(v?: string): string | undefined {
  if (!v) return undefined;
  const text = v
    .replace(/<(\w+)[^>]*(?:display:\s*none|licensetpl)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const half = text.length / 2;
  if (text.length % 2 === 0 && text.slice(0, half) === text.slice(half)) return text.slice(0, half).trim();
  const words = text.split(" ");
  const mid = words.length / 2;
  if (words.length % 2 === 0 && words.slice(0, mid).join(" ") === words.slice(mid).join(" ")) return words.slice(0, mid).join(" ");
  return text || undefined;
}

export async function getImageCredit(title: string): Promise<Pick<PlateImage, "file" | "artist" | "license" | "licenseUrl" | "descriptionUrl"> | undefined> {
  const key = `credit:${normalizeTitle(title)}`;
  const hit = cacheGet<PlateImage | null>(key);
  if (hit !== undefined) return hit ?? undefined;
  const b = bundleFor(title);
  if (b?.summary.thumbnail?.license) return b.summary.thumbnail;
  try {
    const value = await serial(key, async () => {
      const pi = await getJSON<{ query?: { pages?: { pageimage?: string }[] } }>(
        action({ action: "query", prop: "pageimages", piprop: "name", redirects: 1, titles: title }),
      );
      const file = pi.query?.pages?.[0]?.pageimage;
      if (!file) return null;
      const ii = await getJSON<{
        query?: { pages?: { imageinfo?: { descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] }[] };
      }>(action({ action: "query", prop: "imageinfo", iiprop: "extmetadata|url", titles: `File:${file}` }));
      const info = ii.query?.pages?.[0]?.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const strip = cleanCredit;
      return {
        file,
        artist: strip(meta.Artist?.value),
        license: strip(meta.LicenseShortName?.value),
        licenseUrl: strip(meta.LicenseUrl?.value),
        descriptionUrl: info?.descriptionurl,
      };
    });
    cacheSet(key, value);
    return value ?? undefined;
  } catch {
    return undefined;
  }
}

export function isBundled(title: string): boolean {
  return !!bundleFor(title);
}

/* ---------------- cards (the Gallery) ---------------- */

export interface Card {
  title: string;
  displayTitle: string;
  description?: string;
  /** One or two sentences, plain text. */
  excerpt: string;
  thumb?: { src: string; width: number; height: number };
}

interface CardPage {
  title: string;
  index?: number;
  description?: string;
  extract?: string;
  thumbnail?: { source: string; width: number; height: number };
  pageprops?: { disambiguation?: string };
}

const CARD_PROPS = {
  prop: "pageimages|description|extracts|pageprops",
  piprop: "thumbnail",
  pithumbsize: 520,
  exintro: 1,
  explaintext: 1,
  exsentences: 2,
  exlimit: "max",
  ppprop: "disambiguation",
} as const;

const CARD_EXCLUDE = /^(List of|Lists of|Index of|Outline of|Glossary of|Timeline of|Bibliography of)\b|\(disambiguation\)$/i;

function toCards(pages: CardPage[] | undefined): Card[] {
  return (pages ?? [])
    .filter((p) => !p.pageprops?.disambiguation && !CARD_EXCLUDE.test(p.title) && (p.extract ?? "").length > 40)
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => ({
      title: p.title,
      displayTitle: p.title,
      description: p.description,
      excerpt: (p.extract ?? "").replace(/\s+/g, " ").trim(),
      thumb: p.thumbnail && { src: p.thumbnail.source, width: p.thumbnail.width, height: p.thumbnail.height },
    }));
}

/** Pages Wikipedia's own search judges most like this one (CirrusSearch morelike). */
export async function getRelatedCards(seed: string, limit = 14): Promise<Card[]> {
  const key = `related:${normalizeTitle(seed)}:${limit}`;
  const hit = cacheGet<Card[]>(key);
  if (hit) return hit;
  const value = await pooled(key, async () => {
    const data = await getJSON<{ query?: { pages?: CardPage[] } }>(
      action({ action: "query", generator: "search", gsrsearch: `morelike:${seed}`, gsrlimit: limit, gsrnamespace: 0, gsrqiprofile: "classic_noboostlinks", ...CARD_PROPS }),
    );
    return toCards(data.query?.pages);
  });
  cacheSet(key, value);
  return value;
}

/**
 * Wikipedia's own search, returned as Gallery cards, one page at a time.
 * `next` is the offset for the following page, or null when the search is exhausted.
 */
export async function searchCards(query: string, offset = 0, limit = 20): Promise<{ cards: Card[]; next: number | null }> {
  const q = query.trim().slice(0, 200);
  const key = `search-cards:${q.toLowerCase()}:${offset}:${limit}`;
  const hit = cacheGet<{ cards: Card[]; next: number | null }>(key);
  if (hit) return hit;
  const value = await pooled(key, async () => {
    const data = await getJSON<{ query?: { pages?: CardPage[] }; continue?: { gsroffset?: number } }>(
      action({ action: "query", generator: "search", gsrsearch: q, gsrlimit: limit, gsroffset: offset, gsrnamespace: 0, ...CARD_PROPS }),
    );
    return { cards: toCards(data.query?.pages), next: data.continue?.gsroffset ?? null };
  });
  cacheSet(key, value);
  return value;
}

/** Titles that begin with what the visitor is typing, with Wikipedia's one-line descriptions. */
export async function suggestTitles(query: string, limit = 8): Promise<{ title: string; description?: string }[]> {
  const q = query.trim().slice(0, 100);
  if (q.length < 2) return [];
  const key = `suggest:${q.toLowerCase()}:${limit}`;
  const hit = cacheGet<{ title: string; description?: string }[]>(key);
  if (hit) return hit;
  const value = await pooled(key, async () => {
    const data = await getJSON<{ query?: { pages?: { title: string; index?: number; description?: string; pageprops?: { disambiguation?: string } }[] } }>(
      action({ action: "query", generator: "prefixsearch", gpssearch: q, gpslimit: limit, gpsnamespace: 0, prop: "description|pageprops", ppprop: "disambiguation", redirects: 1 }),
    );
    return (data.query?.pages ?? [])
      .filter((p) => !p.pageprops?.disambiguation)
      .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
      .map((p) => ({ title: p.title, description: p.description }));
  });
  cacheSet(key, value);
  return value;
}

/** Cards for known titles, up to twenty per request. */
export async function getCards(titles: string[]): Promise<Card[]> {
  const out: Card[] = [];
  const missing: string[] = [];
  for (const t of titles) {
    const hit = cacheGet<Card>(`card:${normalizeTitle(t)}`);
    if (hit) out.push(hit);
    else missing.push(t);
  }
  for (let i = 0; i < missing.length; i += 20) {
    const batch = missing.slice(i, i + 20);
    const data = await pooled(`cards:${batch.join("|")}`, () =>
      getJSON<{ query?: { pages?: CardPage[] } }>(action({ action: "query", redirects: 1, titles: batch.join("|"), ...CARD_PROPS })),
    );
    for (const c of toCards(data.query?.pages)) {
      cacheSet(`card:${normalizeTitle(c.title)}`, c);
      out.push(c);
    }
  }
  return out;
}

/** A handful of random pages that have images: the surprise in every page of the Gallery. */
export async function getRandomCards(n = 6): Promise<Card[]> {
  const data = await pooled(`random-cards:${Date.now()}`, () =>
    getJSON<{ query?: { pages?: CardPage[] } }>(
      action({ action: "query", generator: "random", grnnamespace: 0, grnlimit: 12, ...CARD_PROPS }),
    ),
  );
  return toCards(data.query?.pages).filter((c) => c.thumb).slice(0, n);
}

export function cardFromSummary(s: FolioSummary): Card {
  return {
    title: s.title,
    displayTitle: s.displayTitle,
    description: s.description,
    excerpt: s.extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(" "),
    thumb: s.thumbnail && { src: s.thumbnail.src, width: s.thumbnail.width, height: s.thumbnail.height },
  };
}
