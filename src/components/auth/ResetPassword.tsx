"use client";

/**
 * Where a lost-password letter leads. The letter has already signed the visitor in (see
 * /auth/callback); here they choose a new password, twice, and are returned to their Study.
 */

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { AUTH } from "@/content/strings";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { useViewer } from "@/store/viewer";
import { useUI } from "@/store/ui";
import { LanternMark } from "@/components/chrome/Icons";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function ResetPassword() {
  const router = useRouter();
  const refresh = useViewer((s) => s.refresh);
  const openLamp = useViewer((s) => s.openLamp);
  const [session, setSession] = useState<"checking" | "ok" | "none">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "working" } | { kind: "error"; message: string }>({ kind: "idle" });

  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }: { data: { user: unknown } }) => setSession(data.user ? "ok" : "none"))
      .catch(() => setSession("none"));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setState({ kind: "error", message: AUTH.passwordRule });
    if (password !== confirm) return setState({ kind: "error", message: AUTH.mismatch });
    setState({ kind: "working" });
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    if (error) {
      const message = /different|same/i.test(error.message) ? "Choose a password you have not used here before." : /weak|short|character/i.test(error.message) ? "Choose a stronger password: longer, with letters and numbers." : AUTH.fallbackError;
      return setState({ kind: "error", message });
    }
    await refresh();
    useUI.getState().say(AUTH.resetDone, 6);
    router.replace("/study");
  };

  return (
    <main className="relative grid min-h-dvh place-items-center px-4 py-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#2b2a26_0%,#141c21_45%,#0a0e13_85%)]" />
      <motion.div
        className="paper relative w-full max-w-md rounded-[3px] px-6 pb-8 pt-9 text-center sm:px-10"
        initial={{ y: 16, opacity: 0, filter: "blur(4px)" }}
        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <div className="mx-auto mb-2 w-fit text-ink/70">
          <LanternMark size={34} />
        </div>
        <h1 className="font-display text-2xl text-ink">{AUTH.resetTitle.text}</h1>
        <p className="font-caps text-[0.62rem] uppercase tracking-[0.16em] text-ink/50">{AUTH.resetTitle.hint}</p>

        {session === "checking" && <p className="mt-8 italic text-ink/55">{AUTH.working}</p>}

        {session === "none" && (
          <div className="mt-7 flex flex-col items-center gap-4">
            <p className="italic text-ink/70">{AUTH.resetNoSession}</p>
            <button type="button" className="ink-button" onClick={() => openLamp(true)}>
              {AUTH.forgotLink}
            </button>
          </div>
        )}

        {session === "ok" && (
          <form onSubmit={submit} className="mt-7 flex flex-col gap-3 text-left" noValidate>
            <label className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-ink/60" htmlFor="new-password">
              {AUTH.fields.newPassword}
            </label>
            <input id="new-password" type="password" autoComplete="new-password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} className="lamp-input" autoFocus />
            <label className="mt-1 font-caps text-[0.66rem] uppercase tracking-[0.16em] text-ink/60" htmlFor="confirm-password">
              {AUTH.fields.confirm}
            </label>
            <input id="confirm-password" type="password" autoComplete="new-password" maxLength={72} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="lamp-input" aria-describedby="reset-error" />
            {confirm && confirm !== password && <p className="text-[0.85rem] italic text-rubric">{AUTH.mismatch}</p>}
            <button type="submit" className="ink-button mt-2" disabled={state.kind === "working"}>
              {state.kind === "working" ? AUTH.working : AUTH.submitReset}
            </button>
            {state.kind === "error" && (
              <p id="reset-error" role="alert" className="text-center text-[0.95rem] italic text-rubric">
                {state.message}
              </p>
            )}
          </form>
        )}
      </motion.div>
    </main>
  );
}
