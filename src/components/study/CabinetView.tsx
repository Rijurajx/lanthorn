"use client";

/** One Cabinet: its name, a note, and the Folios placed in it, laid out as a wall of Plates. */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { audio } from "@/lib/audio";
import { folioHref } from "@/lib/routes";
import { useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { Masonry } from "@/components/gallery/Masonry";
import { LINES } from "@/content/strings";
import { useViewer } from "@/store/viewer";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function CabinetView({ id }: { id: string }) {
  useLanternMode("read");
  const hydrated = useHydrated();
  const router = useRouter();
  const cabinet = useArchive((s) => s.progress.cabinets.find((c) => c.id === id));
  const rename = useArchive((s) => s.renameCabinet);
  const remove = useArchive((s) => s.deleteCabinet);
  const toggleInCabinet = useArchive((s) => s.toggleInCabinet);
  const setPublic = useArchive((s) => s.setCabinetPublic);
  const signed = useViewer((s) => s.status === "signed");
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  if (!hydrated) return <main className="min-h-dvh" />;
  if (!cabinet)
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="text-[1.2rem] italic text-parchment/75">This cabinet is not in your Study.</p>
          <Link href="/study" className="quiet-link mt-6 inline-block">
            {LINES.turnBack}
          </Link>
        </div>
      </main>
    );

  return (
    <main className="relative min-h-dvh px-3 pb-32 pt-20 sm:px-6 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#2b2a26_0%,#141c21_40%,#0a0e13_85%)]" />
      <div className="relative mx-auto max-w-[110rem]">
        <Link href="/study" className="quiet-link mb-6 inline-flex items-center gap-2">
          <span aria-hidden>←</span> The Study
        </Link>

        <motion.header className="mb-10 text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
          {editing ? (
            <form
              className="mx-auto flex max-w-xl flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                rename(cabinet.id, name, note);
                setEditing(false);
              }}
            >
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Cabinet name" className="min-h-12 rounded-[2px] bg-parchment/[0.07] px-3 text-center font-display text-2xl text-parchment focus:outline-none" />
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} rows={2} aria-label="A note about this cabinet" placeholder="A note, if you like" className="rounded-[2px] bg-parchment/[0.07] px-3 py-2 text-center italic text-parchment/80 placeholder:text-parchment/35 focus:outline-none" />
              <div className="flex justify-center gap-3">
                <button type="submit" className="lantern-button">Keep</button>
                <button type="button" className="quiet-link" onClick={() => setEditing(false)}>Leave it</button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="font-display text-[clamp(1.7rem,4.5vw,2.8rem)] text-parchment">{cabinet.name}</h1>
              {cabinet.note && <p className="mx-auto mt-3 max-w-[50ch] italic text-parchment/65">{cabinet.note}</p>}
              <div className="mt-5 flex justify-center gap-5">
                <button
                  type="button"
                  className="quiet-link"
                  onClick={() => {
                    setName(cabinet.name);
                    setNote(cabinet.note);
                    setEditing(true);
                  }}
                >
                  Rename
                </button>
                <button type="button" className="quiet-link" onClick={() => setConfirm(true)}>
                  Empty and close
                </button>
              </div>
              {signed && (
                <div className="mt-4 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cabinet.isPublic !== false}
                    onClick={() => setPublic(cabinet.id, cabinet.isPublic === false)}
                    className="group inline-flex min-h-11 items-center gap-3 text-parchment/70"
                  >
                    <span className={`relative h-5 w-9 rounded-full transition-colors duration-500 ${cabinet.isPublic !== false ? "bg-lantern/70" : "bg-parchment/15"}`}>
                      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-parchment shadow transition-[left] duration-500 ${cabinet.isPublic !== false ? "left-[1.1rem]" : "left-0.5"}`} />
                    </span>
                    {cabinet.isPublic !== false ? "Other visitors may see this cabinet" : "Only you can see this cabinet"}
                  </button>
                  {cabinet.isPublic !== false && (
                    <Link href={`/c/${cabinet.id}`} className="quiet-link inline-flex items-center text-sm">
                      Its page, for sharing
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </motion.header>

        {cabinet.items.length === 0 ? (
          <p className="text-center italic text-parchment/60">
            Nothing here yet. <Link href="/gallery" className="quiet-link">Visit the Gallery</Link> and place a Folio in it.
          </p>
        ) : (
          <Masonry
            items={cabinet.items.map((i) => ({ ...i, ratio: i.thumb ? i.thumb.height / i.thumb.width : 0.5 }))}
            render={(item, i) => (
              <motion.div
                className="group relative"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.7, ease: EASE }}
              >
                <Link href={folioHref(item.title, { depth: 1 }) + "&via=gallery"} className="paper block overflow-hidden rounded-[2px] transition-transform duration-700 group-hover:-translate-y-1">
                  {item.thumb && (
                    <div className="relative m-2 mb-0 overflow-hidden bg-parchment-shadow" style={{ aspectRatio: `${item.thumb.width} / ${item.thumb.height}` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.thumb.src} alt="" loading="lazy" className="plate-img absolute inset-0" />
                      <span aria-hidden className="plate-halftone" />
                    </div>
                  )}
                  <div className="px-4 pb-4 pt-3">
                    <h3 className="text-[1.05rem] leading-snug text-ink">{item.displayTitle}</h3>
                    {item.description && <p className="mt-1 font-caps text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">{item.description.slice(0, 70)}</p>}
                  </div>
                </Link>
                <button
                  type="button"
                  aria-label={`Take ${item.displayTitle} out of this cabinet`}
                  onClick={() => {
                    audio.play("ribbon");
                    toggleInCabinet(cabinet.id, item);
                  }}
                  className="gallery-actions absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-parchment/90 text-ink/60 ring-1 ring-ink/15 transition hover:text-rubric active:scale-90"
                >
                  ×
                </button>
              </motion.div>
            )}
          />
        )}
      </div>

      <AnimatePresence>
        {confirm && (
          <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-night/70 px-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirm(false)}>
            <motion.div role="alertdialog" aria-modal="true" className="paper max-w-sm rounded-[3px] px-8 py-8 text-center" initial={{ y: 14 }} animate={{ y: 0 }} onClick={(e) => e.stopPropagation()}>
              <p className="text-[1.1rem] italic">Empty this cabinet and close it? The Folios stay in the Archive.</p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  className="ink-button"
                  onClick={() => {
                    remove(cabinet.id);
                    router.push("/study");
                  }}
                >
                  Close it
                </button>
                <button type="button" className="ink-button ink-button--quiet" onClick={() => setConfirm(false)}>
                  {LINES.beginAgainStay}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
