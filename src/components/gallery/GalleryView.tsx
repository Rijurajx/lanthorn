"use client";

/**
 * The Gallery: a wall of Plates drawn from live Wikipedia, arranged by what the visitor has been
 * curious about, and changing as their curiosity changes. One page at a time; the visitor turns
 * the page when they want more. Never an endless scroll.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { STAR_BY_ID } from "@/content/constellation";
import { GALLERY_SEARCH, LINES } from "@/content/strings";
import { folioKey } from "@/lib/ascent";
import { searchCards } from "@/lib/wiki";
import { audio } from "@/lib/audio";
import { buildFeedPage, topInterests, weaveShared, type FeedCard, type SharedItemLike } from "@/lib/recommend";
import { api } from "@/lib/client/social";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { ConstellationPicker } from "@/components/constellation/ConstellationPicker";
import { GalleryCard } from "./GalleryCard";
import { Masonry } from "./Masonry";
import { GallerySearch } from "./GallerySearch";

type Status = "idle" | "loading" | "error" | "empty";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function GalleryView() {
  useLanternMode("read");
  const hydrated = useHydrated();
  const progress = useArchive((s) => s.progress);
  const setConstellation = useArchive((s) => s.setConstellation);
  const markAsked = useArchive((s) => s.markConstellationAsked);
  const hideFromGallery = useArchive((s) => s.hideFromGallery);

  const [cards, setCards] = useState<FeedCard[]>([]);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [picking, setPicking] = useState<"first" | "edit" | null>(null);
  /** A search over the Gallery. While it is set, its Plates replace the feed (which is kept). */
  const [sought, setSought] = useState<{ q: string; cards: FeedCard[]; next: number | null; status: Status } | null>(null);
  const seekId = useRef(0);
  const shown = useRef(new Set<string>());
  const loadingRef = useRef(false);
  /** The next page, prepared in the background so turning the page is instant. */
  const ahead = useRef<{ page: number; promise: Promise<FeedCard[]> } | null>(null);

  /** Other visitors' shared cabinets, fetched once per visit. */
  const shared = useRef<Promise<{ watched: SharedItemLike[]; kept: SharedItemLike[] }> | null>(null);
  const getShared = () => {
    if (!shared.current) shared.current = api<{ watched: SharedItemLike[]; kept: SharedItemLike[] }>("/api/gallery/social").catch(() => ({ watched: [], kept: [] }));
    return shared.current;
  };

  const prepare = useCallback((pageIndex: number) => {
    const snapshot = new Set(shown.current);
    ahead.current = {
      page: pageIndex,
      promise: buildFeedPage(useArchive.getState().progress, pageIndex, snapshot).catch(() => []),
    };
  }, []);

  const load = useCallback(async (pageIndex: number, replace: boolean) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setStatus("loading");
    if (replace) {
      shown.current = new Set();
      ahead.current = null;
    }
    try {
      const prepared = !replace && ahead.current?.page === pageIndex ? await ahead.current.promise : null;
      const [raw, social] = await Promise.all([
        prepared && prepared.length ? Promise.resolve(prepared) : buildFeedPage(useArchive.getState().progress, pageIndex, shown.current),
        getShared(),
      ]);
      const woven = weaveShared(raw, useArchive.getState().progress, social.watched, social.kept, shown.current);
      const next = woven.filter((c) => !shown.current.has(c.key));
      next.forEach((c) => shown.current.add(c.key));
      setCards((prev) => (replace ? next : [...prev, ...next]));
      setPage(pageIndex);
      setStatus(next.length ? "idle" : "empty");
      if (next.length) prepare(pageIndex + 1);
    } catch {
      setStatus("error");
    } finally {
      loadingRef.current = false;
    }
  }, [prepare]);

  // First visit: ask for the Constellation. Otherwise lay out the first page.
  useEffect(() => {
    if (!hydrated) return;
    const p = useArchive.getState().progress;
    if (!p.constellationAsked && p.constellation.length === 0) {
      const t = window.setTimeout(() => setPicking("first"), 0);
      return () => window.clearTimeout(t);
    }
    void load(0, true);
  }, [hydrated, load]);

  const settle = (ids: string[]) => {
    setConstellation(ids);
    setPicking(null);
    audio.play("rankUp", { force: true });
    void load(0, true);
  };

  const later = () => {
    markAsked();
    setPicking(null);
    if (cards.length === 0) void load(0, true);
  };

  const hide = (card: FeedCard) => {
    hideFromGallery(card, card.sourceKey);
    setCards((prev) => prev.filter((c) => c.key !== card.key));
    setSought((prev) => (prev ? { ...prev, cards: prev.cards.filter((c) => c.key !== card.key) } : prev));
  };

  const toFeed = (q: string) => (c: import("@/lib/wiki").Card): FeedCard => ({ ...c, key: folioKey(c.title), reason: { kind: "sought", label: q }, score: 0, textOnly: !c.thumb });

  const seek = async (q: string, offset = 0) => {
    const id = ++seekId.current;
    setSought((prev) => ({ q, cards: offset && prev?.q === q ? prev.cards : [], next: prev?.next ?? null, status: "loading" }));
    try {
      const r = await searchCards(q, offset);
      if (id !== seekId.current) return;
      const hidden = new Set(useArchive.getState().progress.hidden);
      setSought((prev) => {
        const base = offset && prev?.q === q ? prev.cards : [];
        const seen = new Set(base.map((c) => c.key));
        const more = r.cards.map(toFeed(q)).filter((c) => !seen.has(c.key) && !hidden.has(c.key));
        const cards = [...base, ...more];
        return { q, cards, next: r.next, status: cards.length ? "idle" : "empty" };
      });
    } catch {
      if (id === seekId.current) setSought((prev) => (prev ? { ...prev, status: "error" } : prev));
    }
  };

  const clearSeek = () => {
    seekId.current++;
    setSought(null);
  };

  const interests = hydrated ? topInterests(progress, 7) : [];
  const stars = progress.constellation.map((id) => STAR_BY_ID.get(id)).filter(Boolean);

  return (
    <main className="relative min-h-dvh px-3 pb-32 pt-20 sm:px-6 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#24333a_0%,#111a20_40%,#0a0e13_85%)]" />
        <div className="stone-texture absolute inset-0 opacity-30" />
      </div>

      <div className="relative mx-auto max-w-[110rem]">
        <motion.header
          className="mb-8 flex flex-col items-center text-center sm:mb-12"
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <ScriptText label="gallery" as="h1" className="font-display text-[clamp(1.8rem,5vw,3rem)] text-parchment" />
          <p className="mt-3 max-w-[40ch] text-[1.05rem] italic text-parchment/65">
            Plates gathered from the deeper stacks, arranged by what you have been curious about.
          </p>

          <div className="mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2">
            {stars.map((s) => (
              <span key={s!.id} className="rounded-full bg-lantern/10 px-3 py-1 font-display text-[0.8rem] text-lantern/90 ring-1 ring-lantern/30">
                {s!.name}
              </span>
            ))}
            {interests
              .filter((i) => !stars.some((s) => s!.seeds.some((t) => t.toLowerCase() === i.key)))
              .slice(0, 5)
              .map((i) => (
                <span key={i.key} className="rounded-full bg-parchment/[0.06] px-3 py-1 text-[0.85rem] italic text-parchment/70 ring-1 ring-parchment/15">
                  {i.label}
                </span>
              ))}
            <button
              type="button"
              onClick={() => setPicking("edit")}
              className="group inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[0.85rem] text-parchment/55 transition-colors hover:text-lantern"
            >
              <span aria-hidden className="transition-transform duration-500 group-hover:rotate-45">✧</span>
              <ScriptText label="constellation" className="text-[0.85rem]" hint={false} />
              <span className="sr-only">: choose your stars</span>
            </button>
          </div>

          <GallerySearch active={sought?.q ?? null} onSeek={(q) => void seek(q)} onClear={clearSeek} />
        </motion.header>

        {sought ? (
          <SoughtWall sought={sought} onHide={hide} onMore={() => sought.next !== null && void seek(sought.q, sought.next)} onRetry={() => void seek(sought.q, sought.cards.length ? (sought.next ?? 0) : 0)} onClear={clearSeek} />
        ) : (
        <>

        {cards.length > 0 && (
          <Masonry
            items={cards.map((c) => ({ ...c, ratio: c.textOnly || !c.thumb ? 0.9 : c.thumb.height / c.thumb.width }))}
            render={(c, i) => <GalleryCard card={c} index={i} onHide={hide} />}
          />
        )}

        {status === "loading" && cards.length === 0 && <SkeletonWall />}

        <div className="mt-14 flex flex-col items-center gap-3">
          <AnimatePresence mode="wait">
            {status === "loading" && cards.length > 0 && (
              <motion.p key="l" className="italic text-parchment/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {LINES.loadingFolio}
              </motion.p>
            )}
            {status === "error" && (
              <motion.div key="e" className="flex flex-col items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="italic text-parchment/70">{LINES.offline}</p>
                <button type="button" className="lantern-button" onClick={() => load(page, cards.length === 0)}>
                  {LINES.retry}
                </button>
              </motion.div>
            )}
            {status === "empty" && (
              <motion.p key="n" className="italic text-parchment/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {LINES.doorsEnd}
              </motion.p>
            )}
            {status === "idle" && cards.length > 0 && (
              <motion.button
                key="more"
                type="button"
                className="lantern-button group"
                onClick={() => {
                  audio.play("unfurl");
                  void load(page + 1, false);
                }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                Turn the page
                <span aria-hidden className="ml-2 inline-block transition-transform duration-500 group-hover:translate-x-1">
                  ❧
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        </>
        )}
      </div>

      <AnimatePresence>
        {picking && (
          <ConstellationPicker
            key="constellation"
            initial={progress.constellation}
            editing={picking === "edit"}
            onSettle={settle}
            onLater={picking === "edit" ? () => setPicking(null) : later}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function SoughtWall({
  sought,
  onHide,
  onMore,
  onRetry,
  onClear,
}: {
  sought: { q: string; cards: FeedCard[]; next: number | null; status: Status };
  onHide: (c: FeedCard) => void;
  onMore: () => void;
  onRetry: () => void;
  onClear: () => void;
}) {
  return (
    <section aria-label={GALLERY_SEARCH.resultsFor(sought.q)}>
      <p className="mb-6 text-center font-caps text-[0.75rem] uppercase tracking-[0.2em] text-parchment/50" aria-live="polite">
        {sought.status === "loading" && !sought.cards.length ? LINES.loadingFolio : GALLERY_SEARCH.resultsFor(sought.q)}
      </p>
      {sought.cards.length > 0 && (
        <Masonry
          key={sought.q}
          items={sought.cards.map((c) => ({ ...c, ratio: c.textOnly || !c.thumb ? 0.9 : c.thumb.height / c.thumb.width }))}
          render={(c, i) => <GalleryCard card={c} index={i} onHide={onHide} />}
        />
      )}
      {sought.status === "loading" && !sought.cards.length && <SkeletonWall />}
      <div className="mt-14 flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {sought.status === "loading" && sought.cards.length > 0 && (
            <motion.p key="l" className="italic text-parchment/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {LINES.loadingFolio}
            </motion.p>
          )}
          {sought.status === "empty" && (
            <motion.p key="n" className="max-w-[40ch] text-center italic text-parchment/65" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {GALLERY_SEARCH.none(sought.q)}
            </motion.p>
          )}
          {sought.status === "error" && (
            <motion.div key="e" className="flex flex-col items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="italic text-parchment/70">{LINES.offline}</p>
              <button type="button" className="lantern-button" onClick={onRetry}>
                {LINES.retry}
              </button>
            </motion.div>
          )}
          {sought.status === "idle" && sought.next !== null && (
            <motion.button key="more" type="button" className="lantern-button group" onClick={() => { audio.play("unfurl"); onMore(); }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              Turn the page
              <span aria-hidden className="ml-2 inline-block transition-transform duration-500 group-hover:translate-x-1">❧</span>
            </motion.button>
          )}
        </AnimatePresence>
        {sought.status !== "loading" && (
          <button type="button" onClick={onClear} className="min-h-11 text-[0.95rem] italic text-parchment/55 transition-colors hover:text-lantern">
            ← {GALLERY_SEARCH.clear}
          </button>
        )}
      </div>
    </section>
  );
}

function SkeletonWall() {
  const heights = [16, 22, 13, 19, 24, 15, 20, 14, 18, 23];
  return (
    <div className="grid grid-cols-2 gap-[18px] md:grid-cols-3 xl:grid-cols-5" aria-hidden>
      {heights.map((h, i) => (
        <div key={i} className="paper animate-pulse rounded-[2px] opacity-[0.12]" style={{ height: `${h}rem`, animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  );
}
