"use client";

/**
 * Scrying (docs/04 section 3.6): the open book on the table. The visitor asks; results appear as
 * parchment tags. Below Warden, results beyond the Chambers are Sealed Folios. From Warden,
 * Scrying reaches every page of the Archive. Curated Chamber Folios answer instantly, offline too.
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { rankAtLeast } from "@/config/archive";
import { CHAMBERS, CHAMBER_ORDER, chamberOf, normalizeTitle } from "@/content/chambers";
import { LABELS, LINES, SCRYING } from "@/content/strings";
import { audio } from "@/lib/audio";
import { folioHref } from "@/lib/routes";
import { bundledSummary, search, type SearchHit } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { BookMark, EmberMark, SealMark } from "@/components/chrome/Icons";

const EASE = [0.22, 0.61, 0.36, 1] as const;

interface Result {
  title: string;
  snippet: string;
  curated: boolean;
  chamberLabel?: string;
}

function localMatches(q: string): Result[] {
  const n = normalizeTitle(q);
  if (n.length < 2) return [];
  const out: Result[] = [];
  for (const id of CHAMBER_ORDER) {
    for (const f of CHAMBERS[id].folios) {
      const s = bundledSummary(f.title);
      const hay = `${f.title} ${s?.description ?? ""} ${f.teaser}`.toLowerCase();
      if (hay.includes(n)) out.push({ title: s?.title ?? f.title, snippet: f.teaser, curated: true, chamberLabel: LABELS[CHAMBERS[id].label].text });
    }
  }
  return out;
}

export function ScryingView() {
  useLanternMode("read");
  const reduce = useReducedMotion();
  const router = useRouter();
  const params = useSearchParams();
  const rank = useRank();
  const folios = useArchive((s) => s.progress.folios);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [answer, setAnswer] = useState<{ term: string; hits: SearchHit[]; failed: boolean } | null>(null);
  const [sealedNote, setSealedNote] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const openEverywhere = rankAtLeast(rank, "warden");

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);

  // Ask Wikipedia after the visitor pauses.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    let alive = true;
    const t = window.setTimeout(() => {
      search(term, 12)
        .then((hits) => alive && setAnswer({ term, hits, failed: false }))
        .catch(() => alive && setAnswer({ term, hits: [], failed: true }));
    }, 380);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [q]);

  const term = q.trim();
  const current = answer && answer.term === term ? answer : null;
  const remote = useMemo(() => (term.length >= 2 ? current?.hits ?? [] : []), [term, current]);
  const state: "idle" | "looking" | "done" | "error" = term.length < 2 ? "idle" : !current ? "looking" : current.failed ? "error" : "done";

  // Keep the address in step, so a search can be shared or revisited.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const term = q.trim();
      router.replace(term ? `/scrying?q=${encodeURIComponent(term)}` : "/scrying", { scroll: false });
    }, 600);
    return () => window.clearTimeout(t);
  }, [q, router]);

  const { inChambers, beyond } = useMemo(() => {
    const local = localMatches(q);
    const seen = new Set(local.map((r) => normalizeTitle(r.title)));
    const inside: Result[] = [...local];
    const outside: Result[] = [];
    for (const h of remote) {
      const key = normalizeTitle(h.title);
      if (seen.has(key)) continue;
      seen.add(key);
      const c = chamberOf(h.title);
      if (c) inside.push({ title: h.title, snippet: h.snippet, curated: true, chamberLabel: LABELS[CHAMBERS[c].label].text });
      else outside.push({ title: h.title, snippet: h.snippet, curated: false });
    }
    return { inChambers: inside, beyond: outside };
  }, [q, remote]);

  const nothing = state === "done" && inChambers.length === 0 && beyond.length === 0;

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_10%,#2b2a26_0%,#141c21_40%,#0a0e13_85%)]" />

      <div className="relative mx-auto max-w-3xl">
        <motion.header
          className="flex flex-col items-center text-center"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <span className="text-parchment/60">
            <BookMark size={44} />
          </span>
          <ScriptText label="scrying" as="h1" className="mt-2 font-display text-[clamp(1.8rem,5vw,2.8rem)] text-parchment" />
        </motion.header>

        <motion.form
          role="search"
          className="paper mt-8 flex items-center gap-3 rounded-[3px] px-5 py-2"
          onSubmit={(e) => {
            e.preventDefault();
            const first = inChambers[0] ?? (openEverywhere ? beyond[0] : undefined);
            if (first) router.push(folioHref(first.title, { depth: first.curated ? 0 : 1 }));
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
        >
          <label htmlFor="scrying-input" className="sr-only">
            Scrying: search the Archive
          </label>
          <input
            ref={input}
            id="scrying-input"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={SCRYING.heading}
            autoComplete="off"
            spellCheck={false}
            className="min-h-14 flex-1 bg-transparent text-[1.25rem] text-ink placeholder:italic placeholder:text-ink/45 focus:outline-none"
          />
          <AnimatePresence>
            {state === "looking" && (
              <motion.span className="scry-ripple" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            )}
          </AnimatePresence>
        </motion.form>
        <p className="mt-3 text-center text-sm italic text-parchment/45">{SCRYING.hint}</p>
        <p className="sr-only" aria-live="polite">
          {state === "looking" ? SCRYING.searching : nothing ? LINES.scryingNothing : term ? `${inChambers.length + beyond.length} answers` : ""}
        </p>

        <AnimatePresence>
          {sealedNote && (
            <motion.div
              className="paper mx-auto mt-6 flex max-w-lg items-center gap-3 rounded-[3px] px-5 py-4"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
            >
              <span className="text-rubric/80">
                <SealMark size={28} />
              </span>
              <p className="text-[1rem] italic">
                <span className="not-italic">{sealedNote}.</span> {LINES.sealed}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {nothing && <p className="mt-12 text-center text-[1.1rem] italic text-parchment/65">{LINES.scryingNothing}</p>}
        {state === "error" && inChambers.length === 0 && <p className="mt-12 text-center italic text-parchment/65">{LINES.offline}</p>}

        {inChambers.length > 0 && (
          <ResultGroup title={SCRYING.inChambers}>
            {inChambers.map((r, i) => (
              <ResultTag key={r.title} result={r} index={i} read={!!folios[normalizeTitle(r.title)]?.read} href={folioHref(r.title)} />
            ))}
          </ResultGroup>
        )}

        {beyond.length > 0 && (
          <ResultGroup title={SCRYING.beyond}>
            {beyond.map((r, i) =>
              openEverywhere ? (
                <ResultTag key={r.title} result={r} index={i} read={!!folios[normalizeTitle(r.title)]?.read} href={folioHref(r.title, { depth: 1 })} />
              ) : (
                <SealedTag
                  key={r.title}
                  result={r}
                  index={i}
                  onOpen={() => {
                    audio.play("locked");
                    setSealedNote(r.title);
                  }}
                />
              ),
            )}
          </ResultGroup>
        )}

        {!term && (
          <div className="mt-14 text-center">
            <p className="italic text-parchment/50">Or begin with a Chamber:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {CHAMBER_ORDER.map((id) => (
                <Link key={id} href={`/chamber/${id}`} className="rounded-full px-4 py-2 text-parchment/75 ring-1 ring-parchment/15 transition hover:text-lantern hover:ring-lantern/40">
                  <ScriptText label={CHAMBERS[id].label} className="text-[0.95rem]" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function ResultGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-center font-caps text-[0.72rem] uppercase tracking-[0.22em] text-parchment/50">{title}</h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</ul>
    </section>
  );
}

function tilt(i: number) {
  return ((i * 53) % 7 - 3) * 0.3;
}

function ResultTag({ result, index, read, href }: { result: Result; index: number; read: boolean; href: string }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, delay: index * 0.04, ease: EASE }}
      style={{ rotate: `${tilt(index)}deg` }}
    >
      <Link href={href} onClick={() => audio.play("folio")} className="paper group relative block h-full rounded-[2px] px-5 py-4 transition-[transform,box-shadow] duration-500 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(230,181,102,0.3)]">
        <span className="block text-[1.12rem] leading-snug text-ink group-hover:text-rubric">{result.title}</span>
        {result.chamberLabel && <span className="mt-0.5 block font-caps text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">{result.chamberLabel}</span>}
        <span className="mt-1.5 line-clamp-2 block text-[0.92rem] italic leading-snug text-ink/65">{result.snippet}</span>
        {read && (
          <span className="absolute bottom-2 right-2.5">
            <EmberMark size={10} />
          </span>
        )}
      </Link>
    </motion.li>
  );
}

function SealedTag({ result, index, onOpen }: { result: Result; index: number; onOpen: () => void }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.04, ease: EASE }}
      style={{ rotate: `${tilt(index)}deg` }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${result.title}. A Sealed Folio.`}
        className="paper relative block h-full w-full rounded-[2px] px-5 py-4 text-left opacity-60 saturate-50 transition hover:opacity-80"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="text-[1.08rem] leading-snug text-ink/80">{result.title}</span>
          <span className="shrink-0 text-rubric/70">
            <SealMark size={22} />
          </span>
        </span>
        <ScriptText label="sealedFolio" tone="paper" align="start" className="mt-1 text-[0.72rem]" />
      </button>
    </motion.li>
  );
}
