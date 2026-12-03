"use client";

/**
 * The Keeper moment (docs/04 sections 3.10 and 8, key moment 7). The Archive speaks plainly for
 * the first time. A letter from the Keeper before is revealed, and the visitor may leave their own.
 * Signed in, the letter is carried to the next Keeper for real; a guest's letter stays in the browser.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LIMITS, rankAtLeast } from "@/config/archive";
import { FIRST_KEEPER_LETTER, KEEPER_ROOM, LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { api } from "@/lib/client/social";
import { lanternState } from "@/lib/lantern";
import { useArchive, useRank } from "@/store/archive";
import { useViewer } from "@/store/viewer";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { LanternMark } from "@/components/chrome/Icons";
import { Ornament } from "@/components/folio/Ornament";

const EASE = [0.22, 0.61, 0.36, 1] as const;

interface Received {
  id: string;
  body: string;
  author: { handle: string; displayName: string };
}

export function KeepersRoom() {
  useLanternMode("read");
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const rank = useRank();
  const judge = useArchive((s) => !!s.judge);
  const letter = useArchive((s) => s.progress.lastLetter);
  const setLetter = useArchive((s) => s.setLastLetter);
  const status = useViewer((s) => s.status);
  const openLamp = useViewer((s) => s.openLamp);
  const [received, setReceived] = useState<Received | null>(null);
  const [delivered, setDelivered] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const draft = typed ?? letter?.text ?? "";
  const setDraft = setTyped;
  const [sealing, setSealing] = useState(false);
  const flame = useRef<HTMLDivElement>(null);
  const isKeeper = rankAtLeast(rank, "keeper");

  // The lamp brightens as the room is entered.
  useEffect(() => {
    if (!isKeeper || reduce) return;
    audio.play("rankUp", { force: true });
    gsap.timeline().to(lanternState, { swell: 1.35, duration: 2.4, ease: "power2.out" }).to(lanternState, { swell: 1, duration: 2, ease: "power2.inOut" });
    gsap.fromTo(flame.current, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: "power3.out" });
  }, [isKeeper, reduce]);

  // A letter from a real Keeper before, if the dark has one to carry (signed in only, never in judge mode).
  useEffect(() => {
    if (status !== "signed" || !isKeeper || judge) return;
    api<{ received: Received | null; mine: { delivered: boolean } | null }>("/api/letters")
      .then((r) => {
        setReceived(r.received);
        setDelivered(!!r.mine?.delivered);
      })
      .catch(() => undefined);
  }, [status, isKeeper, judge]);

  if (hydrated && !isKeeper)
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="text-[1.2rem] italic text-parchment/75">{KEEPER_ROOM.notYet}</p>
          <Link href="/" className="quiet-link mt-6 inline-block">
            {LINES.turnBack}
          </Link>
        </div>
      </main>
    );

  const seal = async () => {
    const text = draft.trim();
    if (!text) return;
    setSealing(true);
    setLetter(text);
    audio.play("quill", { force: true });
    if (status === "signed" && !judge) await api("/api/letters", { method: "POST", json: { body: text } }).catch(() => undefined);
    setSealing(false);
  };

  const sealed = !!letter && letter.text === draft.trim();

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(230,181,102,0.16)_0%,#141c21_45%,#0a0e13_85%)]" />

      <div className="relative mx-auto max-w-3xl">
        <header className="flex flex-col items-center text-center">
          <div ref={flame} className="text-lantern drop-shadow-[0_0_24px_rgba(230,181,102,0.6)]">
            <LanternMark size={64} />
          </div>
          <ScriptText label="keepersRoom" as="h1" className="mt-4 font-display text-[clamp(1.8rem,5vw,2.8rem)] text-parchment" />
        </header>

        {/* The Archive speaks plainly, line by line */}
        <div className="mx-auto mt-10 max-w-[44ch] space-y-4 text-center">
          {KEEPER_ROOM.plain.map((line, i) => (
            <motion.p
              key={i}
              className="text-[clamp(1.1rem,2.4vw,1.35rem)] italic leading-relaxed text-parchment/90"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.4, delay: 1 + i * 1.6, ease: EASE }}
            >
              {line}
            </motion.p>
          ))}
        </div>

        {/* A letter from the Keeper before */}
        <motion.section
          aria-label={KEEPER_ROOM.fromBefore}
          className="paper folio mx-auto mt-14 max-w-[38rem] rounded-[2px] px-7 py-9 sm:px-12"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, rotate: -1.5, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, rotate: -0.6, filter: "blur(0px)" }}
          transition={{ duration: 1.3, delay: 5.4, ease: EASE }}
        >
          <p className="mb-5 text-center font-caps text-[0.72rem] uppercase tracking-[0.2em] text-ink/55">{KEEPER_ROOM.fromBefore}</p>
          {received ? (
            <>
              <p className="whitespace-pre-line text-[1.08rem] italic leading-relaxed text-ink-blue">{received.body}</p>
              <p className="mt-5 text-right italic text-ink/70">
                <Link href={`/keeper/${received.author.handle}`} className="underline-offset-2 hover:text-rubric hover:underline">
                  {received.author.displayName}
                </Link>
                , {KEEPER_ROOM.previousKeeper.toLowerCase()}
              </p>
            </>
          ) : (
            <div className="space-y-3 text-[1.08rem] italic leading-relaxed text-ink-blue">
              {FIRST_KEEPER_LETTER.map((line, i) => (
                <p key={i} className={i === FIRST_KEEPER_LETTER.length - 1 ? "pt-2 text-right text-ink/70" : ""}>
                  {line}
                </p>
              ))}
            </div>
          )}
        </motion.section>

        <Ornament className="my-12 opacity-70 invert" />

        {/* The visitor's own Last Letter */}
        <motion.section
          aria-labelledby="your-letter"
          className="mx-auto max-w-[38rem]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 6.4, ease: EASE }}
        >
          <div className="text-center">
            <ScriptText label="lastLetter" as="h2" className="font-display text-xl text-parchment" />
            <p className="mt-1 text-sm italic text-parchment/55">{KEEPER_ROOM.yoursHint}</p>
          </div>
          <div className="paper mt-5 rounded-[2px] px-5 py-4">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, LIMITS.lastLetterChars))}
              rows={7}
              placeholder={KEEPER_ROOM.placeholder}
              aria-label={KEEPER_ROOM.yours}
              className="w-full resize-none bg-transparent text-[1.06rem] italic leading-relaxed text-ink-blue placeholder:text-ink-blue/40 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3">
              <span className="text-xs text-ink/45">
                {draft.length}/{LIMITS.lastLetterChars}
              </span>
              <button type="button" onClick={seal} disabled={sealing || !draft.trim() || sealed} className="ink-button disabled:opacity-45">
                {sealed ? KEEPER_ROOM.kept : KEEPER_ROOM.keep}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {sealed && (
              <motion.p className="mt-4 text-center italic text-parchment/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {status === "signed" && !judge ? (
                  delivered ? KEEPER_ROOM.carriedDelivered : KEEPER_ROOM.carriedSigned
                ) : (
                  <>
                    {KEEPER_ROOM.carriedGuest}{" "}
                    {!judge && (
                      <button type="button" onClick={() => openLamp(true)} className="text-lantern underline-offset-4 hover:underline">
                        Take the lamp
                      </button>
                    )}
                  </>
                )}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.section>
      </div>
    </main>
  );
}
