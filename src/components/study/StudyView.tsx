"use client";

/**
 * The Study: the visitor's own room, and the hub for everything that is theirs.
 * Who they are and how far they have climbed; their lamp (account); their lantern, voice and
 * sight (settings); their stars, lores, maps, Cabinets, Ribbons and candles; and the Trail of
 * Embers. A quiet menu at the top walks straight to any of them.
 */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RANKS, RANK_LABEL, rankIndex } from "@/config/archive";
import { CHART_MAPS, LORES, STAR_MAKER, STUDY_HUB } from "@/content/strings";
import { ascentFraction, folioKey, type Cabinet } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import { allLores, ownLores } from "@/lib/lores";
import { topInterests } from "@/lib/recommend";
import { chartHref, folioHref } from "@/lib/routes";
import { bundledSummary } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useViewer } from "@/store/viewer";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { ClearSightMark, FlameMark, HourglassMark, HushMark, LanternMark } from "@/components/chrome/Icons";
import { ConstellationPicker } from "@/components/constellation/ConstellationPicker";
import { StarsBar } from "@/components/gallery/StarsBar";
import { LoreCard } from "@/components/lore/LoreCard";
import { MoodGlyph } from "@/components/lore/MoodGlyph";
import { LampPanel } from "./LampPanel";
import { TrailOfEmbers } from "./TrailOfEmbers";

const EASE = [0.22, 0.61, 0.36, 1] as const;
const SECTIONS = ["lamp", "settings", "stars", "lores", "maps", "cabinets", "ribbons", "candles", "trail"] as const;
type SectionId = (typeof SECTIONS)[number];

export function StudyView() {
  useLanternMode("read");
  const hydrated = useHydrated();
  const rank = useRank();
  const p = useArchive((s) => s.progress);
  const setConstellation = useArchive((s) => s.setConstellation);
  const createCabinet = useArchive((s) => s.createCabinet);
  const profile = useViewer((s) => s.profile);
  const [editing, setEditing] = useState<null | { house?: "own" }>(null);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");

  const stats = useMemo(() => {
    const folios = Object.values(p.folios);
    return {
      read: folios.filter((f) => f.read).length,
      minutes: Math.floor(p.candlelightSeconds / 60),
      days: p.days.length,
      lores: (p.lores ?? []).length,
    };
  }, [p]);

  const trail = useMemo(() => {
    const seen = new Set<string>();
    return [...p.trail]
      .reverse()
      .filter((t) => {
        const k = folioKey(t.title);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 12);
  }, [p.trail]);

  if (!hydrated) return <main className="min-h-dvh" />;
  const interests = topInterests(p, 8);
  const candleCards = p.cabinets.flatMap((c) => c.items).filter((i, idx, arr) => p.candles.includes(i.key) && arr.findIndex((x) => x.key === i.key) === idx);
  const next = RANKS[rankIndex(rank) + 1];
  const mine = ownLores(p);
  const ribbons = p.ribbons.map((key) => {
    const title = p.folios[key]?.title ?? key;
    const s = bundledSummary(title);
    return { key, title: s?.title ?? title, display: s?.displayTitle ?? title };
  });

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_30%_0%,#2a2a2a_0%,#141c21_40%,#0a0e13_85%)]" />

      <div className="relative mx-auto max-w-6xl">
        <motion.header className="flex flex-col items-center text-center" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, ease: EASE }}>
          <ScriptText label="study" as="h1" className="font-display text-[clamp(1.8rem,5vw,3rem)] text-parchment" />
          {profile && (
            <p className="mt-3 text-[1.1rem] text-parchment/85">
              {profile.displayName} <span className="text-parchment/45">· @{profile.handle}</span>
            </p>
          )}
          <p className="mt-2 font-display text-xl text-lantern/90">{RANK_LABEL[rank]}</p>
          <div className="mt-3 h-1 w-56 overflow-hidden rounded-full bg-parchment/10" aria-hidden>
            <motion.div className="h-full rounded-full bg-gradient-to-r from-ember to-lantern" initial={{ width: 0 }} animate={{ width: `${ascentFraction(p) * 100}%` }} transition={{ duration: 1.6, delay: 0.4, ease: EASE }} />
          </div>
          <p className="mt-2 text-sm italic text-parchment/50">{next ? STUDY_HUB.toNext(RANK_LABEL[next]) : STUDY_HUB.atTop}</p>

          <dl className="mt-7 grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              [stats.read, STUDY_HUB.statFolios],
              [stats.minutes, STUDY_HUB.statMinutes],
              [stats.days, STUDY_HUB.statDays],
              [stats.lores, STUDY_HUB.statLores],
            ].map(([n, label]) => (
              <div key={label as string} className="rounded-[3px] bg-parchment/[0.04] px-3 py-3 ring-1 ring-parchment/10">
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-2xl text-parchment">{n}</dd>
                <dd className="text-[0.78rem] italic text-parchment/50">{label}</dd>
              </div>
            ))}
          </dl>
        </motion.header>

        <StudyMenu />

        <Section id="lamp">
          <LampPanel />
        </Section>

        <Section id="settings">
          <SettingsPanel />
        </Section>

        <Section
          id="stars"
          action={
            <span className="flex gap-3">
              <button type="button" className="quiet-link" onClick={() => setEditing({ house: "own" })}>
                {STAR_MAKER.title}
              </button>
              <button type="button" className="quiet-link" onClick={() => setEditing({})}>
                Change them
              </button>
            </span>
          }
        >
          {p.constellation.length === 0 && interests.length === 0 ? (
            <p className="italic text-parchment/60">The sky is still unwritten. Choose your stars, or simply read, and the Archive will learn you.</p>
          ) : (
            <div className="flex justify-center sm:justify-start">
              <StarsBar interests={interests} onChanged={() => undefined} onAdd={(house) => setEditing({ house })} />
            </div>
          )}
        </Section>

        <Section
          id="lores"
          action={
            <Link href="/lores/new" className="quiet-link">
              {LORES.write}
            </Link>
          }
        >
          {mine.length === 0 ? (
            <div className="flex flex-col items-start gap-3">
              <p className="max-w-[52ch] italic text-parchment/60">{LORES.intro}</p>
              <Link href="/lores/new" className="lantern-button !min-h-11">
                {LORES.write}
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
              {mine.map((l, i) => (
                <LoreCard key={l.id} lore={l} progress={p} index={i} />
              ))}
            </ul>
          )}
          <Link href="/lores" className="mt-4 inline-block text-[0.92rem] italic text-parchment/50 transition-colors hover:text-lantern">
            {LORES.back} →
          </Link>
        </Section>

        <Section id="maps">
          <p className="mb-4 text-[0.95rem] italic text-parchment/55">{STUDY_HUB.mapsHelp}</p>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link href={chartHref()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-parchment/[0.05] px-4 text-parchment/80 ring-1 ring-parchment/15 transition-colors hover:text-lantern hover:ring-lantern/40">
                <MoodGlyph mood="stars" size={16} /> {CHART_MAPS.archive}
              </Link>
            </li>
            {allLores(p).map((l) => (
              <li key={l.id}>
                <Link href={chartHref(l.id)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-parchment/75 ring-1 ring-parchment/15 transition-colors hover:text-lantern hover:ring-lantern/40" style={{ background: `${l.tint}22` }}>
                  <MoodGlyph mood={l.mood} size={16} /> {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="cabinets"
          action={
            <button type="button" className="quiet-link" onClick={() => setNaming(true)}>
              Make a cabinet
            </button>
          }
        >
          <AnimatePresence>
            {naming && (
              <motion.form
                className="mb-6 flex max-w-md gap-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  createCabinet(name || "A cabinet of curiosities");
                  audio.play("ribbon");
                  setName("");
                  setNaming(false);
                }}
              >
                <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Name it" aria-label="Name a new Cabinet" className="min-h-11 flex-1 rounded-[2px] bg-parchment/[0.07] px-3 text-parchment placeholder:italic placeholder:text-parchment/40 focus:bg-parchment/10 focus:outline-none" />
                <button type="submit" className="lantern-button !min-h-11">
                  Make
                </button>
              </motion.form>
            )}
          </AnimatePresence>
          {p.cabinets.length === 0 ? (
            <p className="italic text-parchment/60">No cabinets yet. Place a Folio in one from the Gallery, or make one here.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {p.cabinets.map((c, i) => (
                <CabinetTile key={c.id} cabinet={c} index={i} />
              ))}
            </ul>
          )}
        </Section>

        <Section
          id="ribbons"
          action={
            <Link href="/ribbons" className="quiet-link">
              {STUDY_HUB.ribbonsOpen}
            </Link>
          }
        >
          {ribbons.length === 0 ? (
            <p className="italic text-parchment/60">{STUDY_HUB.ribbonsEmpty}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {ribbons.map((r) => (
                <li key={r.key}>
                  <Link href={folioHref(r.title)} className="inline-flex min-h-10 items-center gap-2 rounded-[2px] bg-parchment/[0.05] py-1 pl-2 pr-3 text-parchment/80 ring-1 ring-parchment/12 transition-colors hover:text-lantern">
                    <span aria-hidden className="h-5 w-1.5 rounded-b-sm bg-rubric/80" />
                    {r.display}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="candles">
          {candleCards.length === 0 ? (
            <p className="italic text-parchment/60">{STUDY_HUB.candlesEmpty}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {candleCards.map((c) => (
                <li key={c.key}>
                  <Link href={folioHref(c.title)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-lantern/[0.07] px-3 py-1 text-parchment/80 ring-1 ring-lantern/20 transition-colors hover:text-lantern">
                    <FlameMark size={16} />
                    {c.displayTitle}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="trail" title={<ScriptText label="trail" className="font-display text-xl text-parchment/85" align="start" />}>
          {trail.length === 0 ? <p className="italic text-parchment/60">{STUDY_HUB.trailEmpty}</p> : <TrailOfEmbers steps={trail} />}
        </Section>
      </div>

      <AnimatePresence>
        {editing && (
          <ConstellationPicker
            initial={p.constellation}
            editing
            startHouse={editing.house}
            onSettle={(ids) => {
              setConstellation(ids);
              setEditing(null);
            }}
            onLater={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/**
 * The Study's menu. The section in view is marked as the current one (scroll-spy), and the
 * marker glides between buttons. Clicking a button marks it at once.
 */
function StudyMenu() {
  const [current, setCurrent] = useState<SectionId>("lamp");
  useEffect(() => {
    const pick = () => {
      // The current section is the last one whose top has passed a line a third of the way down.
      const line = window.innerHeight * 0.33;
      let found: SectionId = SECTIONS[0];
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      // At the very bottom, the last section is current even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) found = SECTIONS[SECTIONS.length - 1];
      setCurrent(found);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, []);
  // Keep the current button visible inside the scrolling menu on phones.
  useEffect(() => {
    document.getElementById(`study-tab-${current}`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [current]);
  return (
    <nav aria-label={STUDY_HUB.nav} className="sticky top-2 z-30 mx-auto mt-10 w-fit max-w-full">
      <ul className="flex gap-1 overflow-x-auto rounded-full bg-[#0e151b]/85 p-1 ring-1 ring-parchment/12 backdrop-blur-md [scrollbar-width:none]">
        {SECTIONS.map((id) => {
          const on = id === current;
          return (
            <li key={id} className="relative">
              {on && <motion.span layoutId="study-tab" className="absolute inset-0 rounded-full bg-lantern/15 ring-1 ring-lantern/45" transition={{ duration: 0.45, ease: EASE }} />}
              <a
                id={`study-tab-${id}`}
                href={`#${id}`}
                aria-current={on ? "location" : undefined}
                onClick={() => setCurrent(id)}
                className={`relative inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[0.85rem] transition-colors duration-300 ${on ? "text-lantern" : "text-parchment/65 hover:text-parchment"}`}
              >
                {STUDY_HUB.sections[id]}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The visitor's lantern, voice and sight, each with a plain sentence saying what it does. */
function SettingsPanel() {
  const settings = useArchive((s) => s.settings);
  const setLight = useArchive((s) => s.setLight);
  const setHush = useArchive((s) => s.setHush);
  const setClearSight = useArchive((s) => s.setClearSight);
  const openDialog = useUI((s) => s.openDialog);
  const hung = settings.light === "hung";
  const rows: { key: string; icon: React.ReactNode; label: string; help: string; on?: boolean; onToggle?: () => void; action?: { label: string; run: () => void } }[] = [
    { key: "light", icon: <LanternMark size={20} />, label: "Carry the lantern (flashlight)", help: STUDY_HUB.settingsHelp.light, on: !hung, onToggle: () => setLight(hung ? "carried" : "hung") },
    { key: "hush", icon: <HushMark muted={settings.hush} />, label: "Hush (sound off)", help: STUDY_HUB.settingsHelp.hush, on: settings.hush, onToggle: () => setHush(!settings.hush) },
    { key: "clear", icon: <ClearSightMark on={settings.clearSight} />, label: "Clear Sight (plain text)", help: STUDY_HUB.settingsHelp.clearSight, on: settings.clearSight, onToggle: () => setClearSight(!settings.clearSight) },
    { key: "begin", icon: <HourglassMark />, label: "Begin Again (reset)", help: STUDY_HUB.settingsHelp.beginAgain, action: { label: "Begin again…", run: () => openDialog("beginAgain") } },
  ];
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {rows.map((r) => (
        <li key={r.key} className="flex items-center gap-4 rounded-[3px] bg-parchment/[0.04] px-4 py-3 ring-1 ring-parchment/10">
          <span className="text-parchment/60">{r.icon}</span>
          <span className="flex-1">
            <span className="block text-parchment/90">{r.label}</span>
            <span className="block text-[0.85rem] italic text-parchment/50">{r.help}</span>
          </span>
          {r.onToggle ? (
            <button type="button" role="switch" aria-checked={!!r.on} aria-label={r.label} onClick={r.onToggle} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-500 ${r.on ? "bg-lantern/70" : "bg-parchment/15"}`}>
              <motion.span className="absolute top-1 h-5 w-5 rounded-full bg-parchment shadow" animate={{ left: r.on ? 24 : 4 }} transition={{ duration: 0.35, ease: EASE }} />
            </button>
          ) : (
            <button type="button" onClick={r.action!.run} className="min-h-10 shrink-0 rounded-full px-3 text-[0.85rem] italic text-parchment/60 ring-1 ring-parchment/20 transition-colors hover:text-[#e8a796]">
              {r.action!.label}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function Section({ id, title, action, children }: { id: SectionId; title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-14 scroll-mt-20">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-parchment/10 pb-3">
        {title ?? <h2 className="font-display text-xl text-parchment/85">{STUDY_HUB.sections[id]}</h2>}
        {action}
      </div>
      {children}
    </section>
  );
}

function CabinetTile({ cabinet, index }: { cabinet: Cabinet; index: number }) {
  const covers = cabinet.items.filter((i) => i.thumb).slice(0, 3);
  return (
    <motion.li initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.7, ease: EASE }}>
      <Link href={`/cabinet/${cabinet.id}`} className="group block">
        <div className="paper relative grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-1 overflow-hidden rounded-[2px] p-1.5 transition-transform duration-700 ease-[var(--ease-weight)] group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]">
          {covers.length === 0 ? (
            <div className="col-span-3 row-span-2 grid place-items-center text-ink/40">
              <span className="italic">Empty, for now</span>
            </div>
          ) : (
            covers.map((c, i) => (
              <div key={c.key} className={`relative overflow-hidden bg-parchment-shadow ${i === 0 ? (covers.length === 1 ? "col-span-3 row-span-2" : "col-span-2 row-span-2") : covers.length === 2 ? "row-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.thumb!.src} alt="" loading="lazy" className="plate-img absolute inset-0" />
                <span aria-hidden className="plate-halftone" />
              </div>
            ))
          )}
        </div>
        <p className="mt-2.5 text-[1.05rem] text-parchment/90 transition-colors group-hover:text-lantern">{cabinet.name}</p>
        <p className="text-sm italic text-parchment/50">
          {cabinet.items.length} {cabinet.items.length === 1 ? "Folio" : "Folios"}
        </p>
      </Link>
    </motion.li>
  );
}
