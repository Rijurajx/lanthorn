"use client";

/**
 * The Study: the visitor's own room (profile). Their rank, their stars, their Cabinets,
 * the candles they have lit, and the last steps of their Trail of Embers.
 */

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RANK_LABEL } from "@/config/archive";
import { STAR_BY_ID } from "@/content/constellation";
import { ascentFraction, folioKey, type Cabinet } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import { topInterests } from "@/lib/recommend";
import { folioHref } from "@/lib/routes";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { EmberMark, FlameMark } from "@/components/chrome/Icons";
import { Ornament } from "@/components/folio/Ornament";
import { ConstellationPicker } from "@/components/constellation/ConstellationPicker";
import { LampPanel } from "./LampPanel";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function StudyView() {
  useLanternMode("read");
  const hydrated = useHydrated();
  const rank = useRank();
  const p = useArchive((s) => s.progress);
  const setConstellation = useArchive((s) => s.setConstellation);
  const createCabinet = useArchive((s) => s.createCabinet);
  const [editing, setEditing] = useState(false);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");

  const stats = useMemo(() => {
    const folios = Object.values(p.folios);
    return {
      read: folios.filter((f) => f.read).length,
      minutes: Math.floor(p.candlelightSeconds / 60),
      days: p.days.length,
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

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_30%_0%,#2a2a2a_0%,#141c21_40%,#0a0e13_85%)]" />

      <div className="relative mx-auto max-w-6xl">
        <motion.header
          className="flex flex-col items-center text-center"
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <ScriptText label="study" as="h1" className="font-display text-[clamp(1.8rem,5vw,3rem)] text-parchment" />
          <p className="mt-4 font-display text-xl text-lantern/90">{RANK_LABEL[rank]}</p>
          <div className="mt-3 h-px w-48 overflow-hidden rounded bg-parchment/10" aria-hidden>
            <motion.div
              className="h-full bg-gradient-to-r from-ember to-lantern"
              initial={{ width: 0 }}
              animate={{ width: `${ascentFraction(p) * 100}%` }}
              transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
            />
          </div>
          <p className="mt-4 text-[1.02rem] italic text-parchment/65">
            {stats.read} Folios read · {stats.minutes} minutes by candlelight · {stats.days} {stats.days === 1 ? "day" : "days"} in the Archive
          </p>
        </motion.header>

        <LampPanel />

        <Section title="Your stars" action={<button type="button" className="quiet-link" onClick={() => setEditing(true)}>Change them</button>}>
          {p.constellation.length === 0 && interests.length === 0 ? (
            <p className="italic text-parchment/60">The sky is still unwritten. Choose your stars, or simply read, and the Archive will learn you.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {p.constellation.map((id) => {
                const s = STAR_BY_ID.get(id);
                return s ? (
                  <span key={id} className="rounded-full bg-lantern/10 px-3 py-1 font-display text-[0.85rem] text-lantern/90 ring-1 ring-lantern/30">
                    {s.name}
                  </span>
                ) : null;
              })}
              {interests.map((i) => (
                <Link key={i.key} href={folioHref(i.label)} className="rounded-full bg-parchment/[0.06] px-3 py-1 text-[0.9rem] italic text-parchment/75 ring-1 ring-parchment/15 transition-colors hover:text-lantern">
                  {i.label}
                </Link>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Cabinets"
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
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  placeholder="Name it"
                  aria-label="Name a new Cabinet"
                  className="min-h-11 flex-1 rounded-[2px] bg-parchment/[0.07] px-3 text-parchment placeholder:italic placeholder:text-parchment/40 focus:bg-parchment/10 focus:outline-none"
                />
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

        {candleCards.length > 0 && (
          <Section title="Candles you have lit">
            <ul className="flex flex-wrap gap-2">
              {candleCards.map((c) => (
                <li key={c.key}>
                  <Link href={folioHref(c.title)} className="inline-flex items-center gap-1.5 rounded-full bg-lantern/[0.07] px-3 py-1 text-parchment/80 ring-1 ring-lantern/20 transition-colors hover:text-lantern">
                    <FlameMark size={16} />
                    {c.displayTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title={<ScriptText label="trail" className="font-display text-xl text-parchment/85" align="start" />}>
          {trail.length === 0 ? (
            <p className="italic text-parchment/60">Your path has not yet left a mark.</p>
          ) : (
            <ol className="relative ml-2 border-l border-ember/30 pl-6">
              {trail.map((t, i) => (
                <motion.li
                  key={t.title + t.at}
                  className="relative py-1.5"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.5, ease: EASE }}
                >
                  <span className="absolute -left-[31px] top-3">
                    <EmberMark size={10} />
                  </span>
                  <Link href={folioHref(t.title, { depth: t.depth })} className="text-parchment/80 transition-colors hover:text-lantern">
                    {t.title}
                  </Link>
                </motion.li>
              ))}
            </ol>
          )}
        </Section>
      </div>

      <AnimatePresence>
        {editing && (
          <ConstellationPicker
            initial={p.constellation}
            editing
            onSettle={(ids) => {
              setConstellation(ids);
              setEditing(false);
            }}
            onLater={() => setEditing(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function Section({ title, action, children }: { title: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <Ornament className="mb-6 opacity-60 invert" />
      <div className="mb-5 flex items-baseline justify-between gap-4">
        {typeof title === "string" ? <h2 className="font-display text-xl text-parchment/85">{title}</h2> : title}
        {action}
      </div>
      {children}
    </section>
  );
}

function CabinetTile({ cabinet, index }: { cabinet: Cabinet; index: number }) {
  const covers = cabinet.items.filter((i) => i.thumb).slice(0, 3);
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.7, ease: EASE }}
    >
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
