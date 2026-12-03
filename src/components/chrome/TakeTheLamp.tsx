"use client";

/**
 * Take the Lamp (sign in). Optional, never a wall: the Archive is whole without it.
 * Taking the lamp lets the Archive know you on any device and lets others see your Cabinets.
 */

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { useViewer } from "@/store/viewer";
import { LanternMark } from "./Icons";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; email: string } | { kind: "error"; message: string };

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function TakeTheLamp() {
  const open = useViewer((s) => s.dialog);
  const setOpen = useViewer((s) => s.openLamp);
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => input.current?.focus(), 200);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(pathname || "/study")}`;

  const sendLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setState({ kind: "error", message: "That address will not carry a letter." });
      return;
    }
    setState({ kind: "sending" });
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email: clean, options: { emailRedirectTo: redirectTo() } });
    setState(error ? { kind: "error", message: error.status === 429 ? "Too many letters at once. Wait a little, then try again." : "The letter would not go. Try once more." } : { kind: "sent", email: clean });
  };

  const google = async () => {
    setState({ kind: "sending" });
    const { error } = await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
    if (error) setState({ kind: "error", message: "That door is not open yet. Use your email instead." });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] grid place-items-center bg-night/75 px-5 backdrop-blur-[3px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lamp-title"
            className="paper relative w-full max-w-md rounded-[3px] px-7 pb-8 pt-9 text-center sm:px-10"
            initial={{ y: 20, opacity: 0, filter: "blur(4px)", rotate: -0.4 }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)", rotate: -0.2 }}
            exit={{ y: 10, opacity: 0, filter: "blur(3px)" }}
            transition={{ duration: 0.7, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink/50 transition hover:bg-ink/5 hover:text-ink">
              ×
            </button>
            <div className="mx-auto mb-3 w-fit text-ink/70">
              <LanternMark size={38} />
            </div>
            <h2 id="lamp-title" className="font-display text-2xl text-ink">
              Take the Lamp
            </h2>
            <p className="mx-auto mt-2 max-w-[32ch] text-[1.02rem] italic leading-snug text-ink/70">
              The Archive will know you on any device, and your Cabinets may be seen by other visitors.
            </p>

            <AnimatePresence mode="wait">
              {state.kind === "sent" ? (
                <motion.div key="sent" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-7">
                  <p className="text-[1.08rem]">A letter is on its way to</p>
                  <p className="mt-1 font-caps tracking-[0.08em] text-rubric">{state.email}</p>
                  <p className="mt-3 text-[0.95rem] italic text-ink/65">Follow it, and the lamp is yours. You may close this.</p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={sendLetter} className="mt-7 flex flex-col gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <label className="sr-only" htmlFor="lamp-email">
                    Email
                  </label>
                  <input
                    ref={input}
                    id="lamp-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@address"
                    className="min-h-12 rounded-[2px] bg-ink/[0.06] px-4 text-center text-[1.05rem] text-ink placeholder:italic placeholder:text-ink/40 focus:bg-ink/[0.09] focus:outline-none focus-visible:outline-1 focus-visible:outline-ink/40"
                  />
                  <button type="submit" className="ink-button" disabled={state.kind === "sending"}>
                    {state.kind === "sending" ? "Sealing the letter…" : "Send me a letter"}
                  </button>
                  <div className="my-1 flex items-center gap-3 text-[0.8rem] italic text-ink/45">
                    <span className="h-px flex-1 bg-ink/15" />
                    or
                    <span className="h-px flex-1 bg-ink/15" />
                  </div>
                  <button type="button" onClick={google} className="ink-button ink-button--quiet inline-flex items-center justify-center gap-2" disabled={state.kind === "sending"}>
                    <GoogleMark /> Continue with Google
                  </button>
                  <AnimatePresence>
                    {state.kind === "error" && (
                      <motion.p role="alert" className="text-[0.95rem] italic text-rubric" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        {state.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.form>
              )}
            </AnimatePresence>
            <p className="mt-6 text-[0.8rem] italic text-ink/50">You may always wander without it.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#2e2418" fillOpacity="0.8" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}
