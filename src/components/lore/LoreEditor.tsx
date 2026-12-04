"use client";

/**
 * Write or amend a lore. A name, one plain line, an ink, a kind of map, and its Folios.
 * Two quiet helpers, neither of them AI: "Begin from a star" lays down a star's Folios, and
 * "Let the Archive gather" asks Wikipedia's own "more like this" search for kindred pages.
 */

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { allStars } from "@/content/constellation";
import { LORES } from "@/content/strings";
import type { LoreMood } from "@/lib/ascent";
import { audio } from "@/lib/audio";
import { LORE_INKS, LORE_MOODS } from "@/lib/lores";
import { loreHref } from "@/lib/routes";
import { getRelatedCards } from "@/lib/wiki";
import { LORE_MAX_FOLIOS, useArchive } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { FolioPicker, type PickedFolio } from "@/components/folio/FolioPicker";
import { MoodGlyph } from "./MoodGlyph";

const EASE = [0.22, 0.61, 0.36, 1] as const;
const MIN_FOLIOS = 3;

export function LoreEditor({ id }: { id?: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return <main className="min-h-dvh" />;
  return <Editor id={id} />;
}

function Editor({ id }: { id?: string }) {
  useLanternMode("read");
  const router = useRouter();
  const existing = useArchive((s) => (id ? (s.progress.lores ?? []).find((l) => l.id === id) : undefined));
  const custom = useArchive((s) => s.progress.customStars);
  const chosenStars = useArchive((s) => s.progress.constellation);
  const createLore = useArchive((s) => s.createLore);
  const updateLore = useArchive((s) => s.updateLore);
  const deleteLore = useArchive((s) => s.deleteLore);

  const [name, setName] = useState(existing?.name ?? "");
  const [about, setAbout] = useState(existing?.about ?? "");
  const [tint, setTint] = useState(existing?.tint ?? LORE_INKS[0].value);
  const [mood, setMood] = useState<LoreMood>(existing?.mood ?? "mountains");
  const [folios, setFolios] = useState<PickedFolio[]>(existing?.folios ?? []);
  const [gathering, setGathering] = useState(false);
  const [burning, setBurning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stars = allStars(custom ?? []);
  const starOptions = [...stars.filter((s) => chosenStars.includes(s.id)), ...stars.filter((s) => !chosenStars.includes(s.id))];

  const addTitles = (more: PickedFolio[]) => {
    setFolios((cur) => {
      const seen = new Set(cur.map((f) => f.title.toLowerCase()));
      return [...cur, ...more.filter((m) => !seen.has(m.title.toLowerCase()))].slice(0, LORE_MAX_FOLIOS);
    });
  };

  const gather = async () => {
    if (!folios.length) return setError(LORES.needMore(MIN_FOLIOS));
    setGathering(true);
    setError(null);
    try {
      const seeds = folios.slice(0, 3).map((f) => f.title);
      const results = await Promise.all(seeds.map((t) => getRelatedCards(t, 10).catch(() => [])));
      // Interleave so each seed contributes, then take what fits.
      const woven: PickedFolio[] = [];
      for (let i = 0; i < 10; i++) for (const r of results) if (r[i]) woven.push({ title: r[i].title, line: r[i].description });
      addTitles(woven.slice(0, Math.max(0, 12 - folios.length)));
      audio.play("unfurl");
    } finally {
      setGathering(false);
    }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(LORES.name);
    if (folios.length < MIN_FOLIOS) return setError(LORES.needMore(MIN_FOLIOS - folios.length));
    audio.play("rankUp", { force: true });
    if (existing) {
      updateLore(existing.id, { name, about, tint, mood, folios });
      router.push(loreHref(existing.id));
    } else {
      const newId = createLore({ name, about, tint, mood, folios });
      router.push(loreHref(newId));
    }
  };

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 transition-[background] duration-1000" style={{ background: `radial-gradient(ellipse at 50% 0%, ${tint}55 0%, #11191e 42%, #0a0e13 85%)` }} />
      <motion.form onSubmit={save} className="relative mx-auto max-w-3xl" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, ease: EASE }} noValidate>
        <header className="text-center">
          <p className="font-caps text-[0.66rem] uppercase tracking-[0.22em] text-parchment/45">{LORES.index.text}</p>
          <h1 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.6rem)] text-parchment">{existing ? LORES.edit : LORES.write}</h1>
          <p className="mx-auto mt-3 max-w-[52ch] text-[1.02rem] italic text-parchment/65">{LORES.intro}</p>
        </header>

        <div className="mt-10 grid gap-6">
          <Field label={LORES.name}>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={48} placeholder={LORES.namePlaceholder} className="editor-input font-display text-[1.15rem]" autoFocus={!existing} />
          </Field>
          <Field label={LORES.about}>
            <input value={about} onChange={(e) => setAbout(e.target.value)} maxLength={140} placeholder={LORES.aboutPlaceholder} className="editor-input italic" />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label={LORES.ink} group>
              <div role="radiogroup" aria-label={LORES.ink} className="flex flex-wrap gap-2">
                {LORE_INKS.map((ink) => (
                  <button key={ink.id} type="button" role="radio" aria-checked={tint === ink.value} aria-label={ink.name} title={ink.name} onClick={() => setTint(ink.value)} className={`grid h-11 w-11 place-items-center rounded-full transition-transform duration-300 hover:scale-105 ${tint === ink.value ? "ring-2 ring-lantern ring-offset-2 ring-offset-[#0f161b]" : "ring-1 ring-parchment/20"}`} style={{ background: `radial-gradient(circle at 35% 30%, ${ink.value}, ${ink.value}cc 60%, #0a0e13)` }}>
                    {tint === ink.value && <span aria-hidden className="h-2 w-2 rounded-full bg-lantern" />}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={LORES.mood} group>
              <div role="radiogroup" aria-label={LORES.mood} className="grid grid-cols-3 gap-1.5">
                {LORE_MOODS.map((m) => (
                  <button key={m} type="button" role="radio" aria-checked={mood === m} onClick={() => setMood(m)} className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[3px] text-[0.75rem] transition-colors duration-300 ${mood === m ? "bg-lantern/12 text-lantern ring-1 ring-lantern/40" : "text-parchment/55 ring-1 ring-parchment/12 hover:text-parchment"}`}>
                    <MoodGlyph mood={m} size={20} />
                    {LORES.moods[m]}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="rounded-[3px] bg-deep-stone/40 p-4 ring-1 ring-parchment/10 sm:p-5">
            <FolioPicker value={folios} onChange={setFolios} max={LORE_MAX_FOLIOS} label={LORES.folios} />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <label className="relative">
                <span className="sr-only">{LORES.fromStar}</span>
                <select
                  value=""
                  onChange={(e) => {
                    const st = stars.find((s) => s.id === e.target.value);
                    if (st) {
                      addTitles(st.seeds.map((t) => ({ title: t })));
                      if (!name.trim()) setName(st.name);
                      if (!about.trim()) setAbout(st.hint);
                    }
                  }}
                  className="min-h-11 appearance-none rounded-full bg-parchment/[0.05] pl-4 pr-9 text-[0.9rem] text-parchment/75 ring-1 ring-parchment/15 focus:outline-none focus:ring-lantern/40"
                >
                  <option value="">{LORES.fromStar}…</option>
                  {starOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.hint})
                    </option>
                  ))}
                </select>
                <span aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-parchment/45">▾</span>
              </label>
              <button type="button" onClick={gather} disabled={gathering || folios.length >= LORE_MAX_FOLIOS} className="group inline-flex min-h-11 flex-col items-start justify-center rounded-full px-4 leading-tight text-parchment/75 ring-1 ring-parchment/15 transition-colors hover:text-lantern hover:ring-lantern/40 disabled:opacity-40">
                <span className="text-[0.9rem]">{gathering ? LORES.gathering : LORES.gather}</span>
                <span className="font-caps text-[0.55rem] uppercase tracking-[0.14em] text-parchment/40">{LORES.gatherHint}</span>
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p role="alert" className="mt-5 text-center italic text-[#e3a593]" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="submit" className="lantern-button">
            {existing ? LORES.saveEdit : LORES.save}
          </button>
          <button type="button" onClick={() => router.back()} className="min-h-11 px-3 italic text-parchment/55 transition-colors hover:text-parchment">
            {LORES.cancel}
          </button>
        </div>

        {existing && (
          <div className="mt-14 border-t border-parchment/10 pt-6 text-center">
            {!burning ? (
              <button type="button" onClick={() => setBurning(true)} className="min-h-11 px-3 text-[0.92rem] italic text-[#d79a8a]/80 transition-colors hover:text-[#e8a796]">
                {LORES.delete}
              </button>
            ) : (
              <div className="mx-auto max-w-md">
                <p className="italic text-parchment/70">{LORES.deleteConfirm}</p>
                <div className="mt-4 flex justify-center gap-3">
                  <button type="button" onClick={() => setBurning(false)} className="min-h-11 rounded-full px-4 text-parchment/70 ring-1 ring-parchment/20">
                    {LORES.keep}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteLore(existing.id);
                      audio.play("locked");
                      router.push("/lores");
                    }}
                    className="min-h-11 rounded-full bg-rubric/80 px-5 text-parchment"
                  >
                    {LORES.burn}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.form>
    </main>
  );
}

function Field({ label, children, group }: { label: string; children: React.ReactNode; group?: boolean }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="flex flex-col gap-2">
      <span className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-parchment/55">{label}</span>
      {children}
    </Tag>
  );
}
