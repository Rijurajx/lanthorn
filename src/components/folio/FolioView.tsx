"use client";

/**
 * A Folio: a parchment page lit by the lantern on a dark surface (docs/04 section 3.5).
 * The Opening first (drop cap, summary, Plate), then a quiet Unfurl for the rest of the
 * introduction. Never a wall of text. Active time is counted; the page counts as read after
 * twenty active seconds. Wikipedia is credited at the foot, beautifully.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { DEPTH, LIMITS, rankAtLeast } from "@/config/archive";
import { lanternState } from "@/lib/lantern";
import { GateCrossing } from "./GateCrossing";
import { CHAMBERS, chamberOf } from "@/content/chambers";
import { ATTRIBUTION, LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { folioKey } from "@/lib/ascent";
import { chamberHref } from "@/lib/routes";
import { WikiError, bundledSummary, getIntro, getSummary, type FolioSummary } from "@/lib/wiki";
import { useActiveTime } from "@/hooks/useActiveTime";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { RibbonMark, SealMark } from "@/components/chrome/Icons";
import { Ornament } from "./Ornament";
import { Plate } from "./Plate";

type Load =
  | { state: "loading" }
  | { state: "ready"; summary: FolioSummary }
  | { state: "error"; kind: WikiError["kind"] };

interface Props {
  title: string;
  depth: number;
  viaDoor: boolean;
  /** Opened from the Gallery: one step from the Chambers, open at any rank (docs/decisions). */
  viaGallery?: boolean;
  /** Slots filled by later features (Whispered Doors, Marginalia, Tending). */
  renderDoors?: (summary: FolioSummary, depth: number) => ReactNode;
  renderParagraph?: (index: number, text: string, summary: FolioSummary) => ReactNode;
  renderTools?: (summary: FolioSummary) => ReactNode;
}

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function FolioView({ title, depth, viaDoor, viaGallery = false, renderDoors, renderParagraph, renderTools }: Props) {
  useLanternMode("read");
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const rank = useRank();
  const openFolio = useArchive((s) => s.openFolio);
  const recordActive = useArchive((s) => s.recordActive);
  const markUnfurled = useArchive((s) => s.markUnfurled);
  const toggleRibbon = useArchive((s) => s.toggleRibbon);
  const ribbons = useArchive((s) => s.progress.ribbons);
  const undervaultCrossed = useArchive((s) => s.progress.undervaultCrossed);
  const crossUndervault = useArchive((s) => s.crossUndervault);
  const [crossing, setCrossing] = useState(false);

  const initial = useMemo<Load>(() => {
    const b = bundledSummary(title);
    return b ? { state: "ready", summary: b } : { state: "loading" };
  }, [title]);
  const [load, setLoad] = useState<Load>(initial);
  const [attempt, setAttempt] = useState(0);
  const [unfurl, setUnfurl] = useState<"closed" | "loading" | "open" | "failed">("closed");
  const [rest, setRest] = useState<string[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const curatedChamber = chamberOf(title) ?? (load.state === "ready" ? chamberOf(load.summary.title) : undefined);
  const isUndervault = !curatedChamber;
  const canUnfurl = rankAtLeast(rank, "scribe");
  const sealed =
    hydrated &&
    isUndervault &&
    !viaGallery &&
    (!rankAtLeast(rank, "acolyte") || (!rankAtLeast(rank, "warden") && depth > LIMITS.undervaultStepsAtAcolyte));

  // Fetch the Opening (curated Folios come from the bundle instantly).
  useEffect(() => {
    if (initial.state === "ready" && attempt === 0) return;
    let alive = true;
    getSummary(title)
      .then((summary) => alive && setLoad({ state: "ready", summary }))
      .catch((e: unknown) => alive && setLoad({ state: "error", kind: e instanceof WikiError ? e.kind : "failed" }));
    return () => {
      alive = false;
    };
  }, [title, attempt, initial]);

  const canonical = load.state === "ready" ? load.summary.title : title;

  // The first time an Acolyte or above steps into the Undervaults, the gate scene plays.
  useEffect(() => {
    if (!hydrated || load.state !== "ready" || sealed || !isUndervault || undervaultCrossed) return;
    if (!rankAtLeast(rank, "acolyte")) return;
    crossUndervault();
    // The scene must outlive the store flag it clears, so it is held in local state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCrossing(true);
  }, [hydrated, load.state, sealed, isUndervault, undervaultCrossed, rank, crossUndervault]);

  // Depth: each step away from the Chambers, the lantern shrinks a little.
  useEffect(() => {
    const target = isUndervault ? Math.max(DEPTH.minimumFactor, 1 - Math.max(1, depth) * DEPTH.shrinkPerStep) : 1;
    gsap.to(lanternState, { depthFactor: target, duration: 1.4, ease: "power2.out" });
    return () => {
      gsap.to(lanternState, { depthFactor: 1, duration: 1, ease: "power2.out" });
    };
  }, [isUndervault, depth]);

  // Record the visit once the page is ready and open.
  useEffect(() => {
    if (!hydrated || load.state !== "ready" || sealed) return;
    openFolio({ title: canonical, depth, viaDoor, undervault: isUndervault });
    audio.play("folio");
  }, [hydrated, load.state, sealed, canonical, depth, viaDoor, isUndervault, openFolio]);

  const onTick = useCallback((s: number) => recordActive(canonical, s), [recordActive, canonical]);
  useActiveTime(hydrated && load.state === "ready" && !sealed, onTick);

  const doUnfurl = useCallback(async () => {
    if (load.state !== "ready") return;
    setUnfurl("loading");
    audio.play("unfurl");
    try {
      const paragraphs = await getIntro(canonical);
      const first = load.summary.extract.slice(0, 60);
      const remaining = paragraphs.filter((p, i) => !(i === 0 && p.slice(0, 60) === first));
      setRest(remaining);
      setUnfurl("open");
      if (remaining.length === 0) markUnfurled(canonical);
    } catch {
      setUnfurl("failed");
    }
  }, [load, canonical, markUnfurled]);

  // Unfurled fully once the visitor reaches the end of the page.
  useEffect(() => {
    if (unfurl !== "open" || !endRef.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && markUnfurled(canonical), { threshold: 1 });
    io.observe(endRef.current);
    return () => io.disconnect();
  }, [unfurl, canonical, markUnfurled]);

  const chamber = curatedChamber ? CHAMBERS[curatedChamber] : undefined;
  const ribboned = ribbons.includes(folioKey(canonical));

  return (
    <main className={`relative min-h-dvh px-3 pb-28 pt-20 sm:px-6 sm:pt-24 ${isUndervault ? "folio-undervault" : ""}`}>
      <Backdrop undervault={isUndervault} tint={chamber?.tint} />
      {crossing && <GateCrossing onDone={() => setCrossing(false)} />}

      {chamber && (
        <nav aria-label="Where you are" className="relative z-10 mx-auto mb-5 flex max-w-[46rem] justify-center">
          <Link
            href={chamberHref(chamber.id)}
            className="group inline-flex items-center gap-2 text-parchment/55 transition-colors hover:text-lantern"
          >
            <span aria-hidden className="transition-transform duration-500 group-hover:-translate-x-1">
              ←
            </span>
            <ScriptText label={chamber.label} className="text-[0.9rem]" />
          </Link>
        </nav>
      )}

      <AnimatePresence mode="wait">
        {sealed ? (
          <Sealed key="sealed" />
        ) : load.state === "loading" ? (
          <Unrolling key="loading" />
        ) : load.state === "error" ? (
          <ErrorPage key="error" kind={load.kind} onRetry={() => setAttempt((a) => a + 1)} />
        ) : (
          <motion.article
            key={load.summary.title}
            className="paper folio relative z-10 mx-auto max-w-[46rem] rounded-[2px] px-6 pb-10 pt-10 sm:px-14 sm:pb-14 sm:pt-14"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, rotateX: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
            transition={{ duration: 0.9, ease: EASE }}
            style={{ transformPerspective: 1200 }}
            aria-labelledby="folio-title"
          >
            {isUndervault && (
              <span className="absolute left-5 top-4 flex items-center gap-1.5 text-ink/50" title="An Undervault Folio">
                <SealMark size={16} />
                <ScriptText label="undervaults" tone="paper" hint={false} className="text-[0.7rem]" />
              </span>
            )}

            {rankAtLeast(rank, "acolyte") && (
              <button
                type="button"
                onClick={() => {
                  audio.play("ribbon");
                  toggleRibbon(canonical);
                }}
                aria-pressed={ribboned}
                className="group absolute -top-1 right-6 flex flex-col items-center sm:right-10"
              >
                <motion.span
                  className="block text-ink/45"
                  animate={{ y: ribboned ? 6 : 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 16 }}
                >
                  <RibbonMark filled={ribboned} size={34} />
                </motion.span>
                <ScriptText
                  label="ribbon"
                  tone="paper"
                  className="text-[0.68rem] text-ink/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </button>
            )}

            <header className="mb-7 text-center">
              <h1 id="folio-title" className="font-display text-[clamp(1.9rem,5vw,2.9rem)] leading-[1.1] text-ink">
                {load.summary.displayTitle}
              </h1>
              {load.summary.description && (
                <p className="font-caps mt-3 text-[0.82rem] uppercase tracking-[0.16em] text-ink/60">{load.summary.description}</p>
              )}
            </header>

            <Ornament className="mb-8" />

            <div className="folio-body">
              {load.summary.thumbnail || load.summary.kind === "standard" ? (
                <Plate
                  title={load.summary.title}
                  image={load.summary.original && load.summary.original.width < 1600 ? load.summary.original : load.summary.thumbnail}
                  className="folio-plate"
                />
              ) : null}

              <section aria-label="The Opening">
                <Paragraph index={0} text={load.summary.extract} summary={load.summary} dropCap render={renderParagraph} />
              </section>

              <div className="clear-both" />

              <AnimatePresence initial={false}>
                {unfurl === "open" && rest.length > 0 && (
                  <motion.section
                    key="unfurled"
                    aria-label="Unfurled"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                    animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                    transition={{ duration: 1.3, ease: EASE }}
                    className="mt-2"
                  >
                    <Ornament className="my-7" />
                    {rest.map((p, i) => (
                      <Paragraph key={i} index={i + 1} text={p} summary={load.summary} render={renderParagraph} />
                    ))}
                  </motion.section>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-8 flex flex-col items-center gap-2">
              {unfurl === "closed" || unfurl === "loading" || unfurl === "failed" ? (
                canUnfurl ? (
                  <button
                    type="button"
                    onClick={doUnfurl}
                    disabled={unfurl === "loading"}
                    className="group unfurl-control flex flex-col items-center text-ink/70 transition-colors hover:text-rubric disabled:opacity-60"
                  >
                    <UnfurlMark spinning={unfurl === "loading"} />
                    <ScriptText label="unfurl" tone="paper" className="text-[0.95rem]" />
                    {unfurl === "failed" && <span className="mt-1 text-sm italic text-rubric">{LINES.error}</span>}
                  </button>
                ) : (
                  <p className="text-center text-[0.95rem] italic text-ink/55">{LINES.unfurlLocked}</p>
                )
              ) : null}
            </div>

            <div ref={endRef} aria-hidden className="h-px" />

            {renderTools?.(load.summary)}

            {renderDoors?.(load.summary, depth)}

            <footer className="mt-10 border-t border-ink/15 pt-4 text-center">
              <p className="font-caps text-[0.66rem] uppercase leading-relaxed tracking-[0.14em] text-ink/55">
                {ATTRIBUTION.prefix} ·{" "}
                <a href={ATTRIBUTION.licenseUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-rubric hover:underline">
                  {ATTRIBUTION.license}
                </a>{" "}
                ·{" "}
                <a href={load.summary.pageUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-rubric hover:underline">
                  read the original
                </a>
              </p>
            </footer>
          </motion.article>
        )}
      </AnimatePresence>
    </main>
  );
}

function Paragraph({
  index,
  text,
  summary,
  dropCap,
  render,
}: {
  index: number;
  text: string;
  summary: FolioSummary;
  dropCap?: boolean;
  render?: Props["renderParagraph"];
}) {
  if (render) return <>{render(index, text, summary)}</>;
  return <FolioParagraph text={text} dropCap={dropCap} />;
}

export function FolioParagraph({ text, dropCap }: { text: string; dropCap?: boolean }) {
  if (!dropCap || text.length < 2) return <p className="folio-p">{text}</p>;
  const first = text.match(/^[\s"'“‘(]*\p{L}/u)?.[0] ?? text[0];
  return (
    <p className="folio-p">
      <span className="drop-cap" aria-hidden>
        {first.trim()}
      </span>
      <span className="sr-only">{first}</span>
      {text.slice(first.length)}
    </p>
  );
}

function UnfurlMark({ spinning }: { spinning: boolean }) {
  return (
    <svg width="46" height="20" viewBox="0 0 46 20" aria-hidden className={`mb-1 transition-transform duration-700 group-hover:translate-y-0.5 ${spinning ? "animate-pulse" : ""}`}>
      <g filter="url(#ink-rough)" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <ellipse cx="8" cy="10" rx="4" ry="7" />
        <ellipse cx="38" cy="10" rx="4" ry="7" />
        <path d="M8 3 H38 M8 17 H38" />
        <path d="M19 9 l4 4 l4 -4" />
      </g>
    </svg>
  );
}

function Backdrop({ undervault, tint }: { undervault: boolean; tint?: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0">
      <div
        className="absolute inset-0"
        style={{
          background: undervault
            ? "radial-gradient(ellipse at 50% 30%, #17232a 0%, #0c1118 60%, #06090c 100%)"
            : `radial-gradient(ellipse at 50% 20%, ${tint ?? "#1b2a30"}33 0%, #121b21 35%, #0c1118 75%)`,
        }}
      />
      {undervault && <div className="stone-texture absolute inset-0 opacity-60" />}
    </div>
  );
}

function Unrolling() {
  return (
    <motion.div
      className="relative z-10 mx-auto mt-[18vh] flex max-w-md flex-col items-center gap-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="paper unrolling h-3 w-48 rounded-full" />
      <p className="italic text-parchment/70">{LINES.loadingFolio}</p>
    </motion.div>
  );
}

function ErrorPage({ kind, onRetry }: { kind: WikiError["kind"]; onRetry: () => void }) {
  const line = kind === "not-found" ? LINES.notFound : kind === "offline" ? LINES.offline : LINES.error;
  return (
    <motion.div
      className="paper relative z-10 mx-auto mt-[14vh] max-w-md rounded-[2px] px-8 py-10 text-center"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
    >
      <p className="text-[1.15rem] italic">{line}</p>
      <div className="mt-6 flex justify-center gap-3">
        {kind !== "not-found" && (
          <button type="button" className="ink-button" onClick={onRetry}>
            {LINES.retry}
          </button>
        )}
        <Link href="/" className="ink-button ink-button--quiet inline-flex items-center">
          {LINES.turnBack}
        </Link>
      </div>
    </motion.div>
  );
}

function Sealed() {
  return (
    <motion.div
      className="paper relative z-10 mx-auto mt-[14vh] max-w-md rounded-[2px] px-8 py-10 text-center"
      initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="mx-auto mb-4 w-fit text-rubric/80">
        <SealMark size={44} />
      </div>
      <ScriptText label="sealedFolio" tone="paper" className="mb-4 text-lg" />
      <p className="text-[1.1rem] italic">{LINES.sealed}</p>
      <Link href="/" className="ink-button ink-button--quiet mt-6 inline-flex items-center">
        {LINES.turnBack}
      </Link>
    </motion.div>
  );
}
