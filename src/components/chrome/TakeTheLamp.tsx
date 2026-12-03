"use client";

/**
 * Take the Lamp (accounts). Optional, never a wall: the Archive is whole without it.
 * Three faces on one sheet of parchment: sign in (username or email, or Google), sign up
 * (username, email, password twice, then a verification letter) and a lost password.
 * Every request goes through our own routes, so a username never reveals an address.
 */

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AUTH } from "@/content/strings";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { useViewer } from "@/store/viewer";
import { LanternMark } from "./Icons";

type Mode = "signIn" | "signUp" | "forgot";
type Phase = { kind: "idle" } | { kind: "working" } | { kind: "sent"; email?: string } | { kind: "error"; message: string };

const EASE = [0.22, 0.61, 0.36, 1] as const;
const USERNAME = /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/;

async function post(path: string, body: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await r.json().catch(() => ({}))) as { error?: string };
    return r.ok ? { ok: true } : { ok: false, error: data.error ?? AUTH.fallbackError };
  } catch {
    return { ok: false, error: AUTH.fallbackError };
  }
}

export function TakeTheLamp() {
  const open = useViewer((s) => s.dialog);
  const setOpen = useViewer((s) => s.openLamp);
  const refresh = useViewer((s) => s.refresh);
  const pathname = usePathname();
  const [mode, setMode] = useState<Mode>("signIn");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => sheet.current?.querySelector<HTMLInputElement>("input")?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen, mode]);

  const switchTo = (m: Mode) => {
    setMode(m);
    setPhase({ kind: "idle" });
  };
  const close = () => {
    setOpen(false);
    window.setTimeout(() => switchTo("signIn"), 500);
  };
  const next = pathname && !pathname.startsWith("/auth") ? pathname : "/study";

  const google = async () => {
    setPhase({ kind: "working" });
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) setPhase({ kind: "error", message: AUTH.googleFailed });
  };

  const signedIn = async () => {
    // The session cookie is set by the server; tell the browser client and the Archive.
    await supabaseBrowser().auth.refreshSession().catch(() => null);
    await refresh();
    setOpen(false);
    window.setTimeout(() => switchTo("signIn"), 500);
  };

  const heading = mode === "forgot" ? AUTH.forgotTitle : AUTH.tabs[mode];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] grid place-items-center overflow-y-auto bg-night/75 px-3 py-6 backdrop-blur-[3px] sm:px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={close}
        >
          <motion.div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lamp-title"
            className="paper relative w-full max-w-md rounded-[3px] px-6 pb-7 pt-9 text-center sm:px-10"
            initial={{ y: 20, opacity: 0, filter: "blur(4px)", rotate: -0.4 }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)", rotate: -0.2 }}
            exit={{ y: 10, opacity: 0, filter: "blur(3px)" }}
            transition={{ duration: 0.7, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" aria-label={AUTH.close} onClick={close} className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-xl text-ink/50 transition hover:bg-ink/5 hover:text-ink">
              ×
            </button>
            <div className="mx-auto mb-2 w-fit text-ink/70">
              <LanternMark size={34} />
            </div>
            <h2 id="lamp-title" className="font-display text-2xl text-ink">
              {AUTH.title}
            </h2>

            {mode !== "forgot" ? (
              <div role="tablist" aria-label={AUTH.title} className="relative mx-auto mt-5 grid max-w-sm grid-cols-2 rounded-full bg-ink/[0.06] p-1">
                {(["signIn", "signUp"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => switchTo(m)}
                    className={`relative z-10 flex min-h-11 flex-col items-center justify-center rounded-full px-3 leading-tight transition-colors duration-500 ${mode === m ? "text-ink" : "text-ink/50 hover:text-ink/75"}`}
                  >
                    {mode === m && <motion.span layoutId="lamp-tab" className="absolute inset-0 -z-10 rounded-full bg-parchment shadow-[0_2px_8px_-3px_rgba(46,36,24,0.5)] ring-1 ring-ink/10" transition={{ duration: 0.5, ease: EASE }} />}
                    <span className="whitespace-nowrap font-display text-[0.88rem] sm:text-[0.92rem]">{AUTH.tabs[m].text}</span>
                    <span className="font-caps text-[0.58rem] uppercase tracking-[0.16em] opacity-70">{AUTH.tabs[m].hint}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <p className="font-display text-lg text-ink/85">{heading.text}</p>
                <p className="font-caps text-[0.62rem] uppercase tracking-[0.16em] text-ink/50">{heading.hint}</p>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode + (phase.kind === "sent" ? "-sent" : "")}
                initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {phase.kind === "sent" ? (
                  <Sent mode={mode} email={phase.email} onBack={() => switchTo("signIn")} />
                ) : mode === "signIn" ? (
                  <SignInForm phase={phase} setPhase={setPhase} onDone={signedIn} onForgot={() => switchTo("forgot")} onGoogle={google} />
                ) : mode === "signUp" ? (
                  <SignUpForm phase={phase} setPhase={setPhase} next={next} onGoogle={google} />
                ) : (
                  <ForgotForm phase={phase} setPhase={setPhase} onBack={() => switchTo("signIn")} />
                )}
              </motion.div>
            </AnimatePresence>
            <p className="mt-6 text-[0.8rem] italic text-ink/50">{AUTH.wander}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- the three faces ---------------- */

type FormProps = { phase: Phase; setPhase: (p: Phase) => void };

function SignInForm({ phase, setPhase, onDone, onForgot, onGoogle }: FormProps & { onDone: () => void; onForgot: () => void; onGoogle: () => void }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhase({ kind: "working" });
    const r = await post("/api/auth/sign-in", { identifier, password });
    if (r.ok) onDone();
    else setPhase({ kind: "error", message: r.error! });
  };
  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3 text-left" noValidate>
      <Field label={AUTH.fields.identifier} value={identifier} onChange={setIdentifier} autoComplete="username" placeholder={AUTH.placeholders.identifier} />
      <PasswordField label={AUTH.fields.password} value={password} onChange={setPassword} autoComplete="current-password" />
      <button type="button" onClick={onForgot} className="-mt-1 self-end py-1 text-[0.88rem] italic text-rubric/80 underline-offset-4 hover:underline">
        {AUTH.forgotLink}
      </button>
      <Submit working={phase.kind === "working"} label={AUTH.submitSignIn} />
      <Or />
      <GoogleButton onClick={onGoogle} disabled={phase.kind === "working"} />
      <ErrorLine phase={phase} />
    </form>
  );
}

function SignUpForm({ phase, setPhase, next, onGoogle }: FormProps & { next: string; onGoogle: () => void }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [free, setFree] = useState<{ name: string; free: boolean; reason?: string } | null>(null);

  // Ask quietly whether the name is free, once typing pauses.
  useEffect(() => {
    const name = username.trim().toLowerCase();
    if (!USERNAME.test(name)) return;
    const ctl = new AbortController();
    const t = window.setTimeout(async () => {
      try {
        const r = await fetch(`/api/auth/username?name=${encodeURIComponent(name)}`, { signal: ctl.signal });
        const data = (await r.json()) as { free: boolean; reason?: string };
        setFree({ name, ...data });
      } catch {
        /* the form still checks on submit */
      }
    }, 450);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [username]);

  const name = username.trim().toLowerCase();
  const nameNote = !name
    ? undefined
    : !USERNAME.test(name)
      ? { tone: "muted" as const, text: "3 to 32 lowercase letters, numbers or dashes." }
      : free?.name === name
        ? free.free
          ? { tone: "good" as const, text: AUTH.usernameFree }
          : { tone: "bad" as const, text: AUTH.usernameTaken }
        : undefined;
  const mismatch = confirm.length > 0 && confirm !== password;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!USERNAME.test(name)) return setPhase({ kind: "error", message: "Choose a username of 3 to 32 lowercase letters, numbers or dashes." });
    if (password.length < 8) return setPhase({ kind: "error", message: AUTH.passwordRule });
    if (password !== confirm) return setPhase({ kind: "error", message: AUTH.mismatch });
    setPhase({ kind: "working" });
    const r = await post("/api/auth/sign-up", { username: name, email, password, confirm, next });
    setPhase(r.ok ? { kind: "sent", email: email.trim() } : { kind: "error", message: r.error! });
  };

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3 text-left" noValidate>
      <Field label={AUTH.fields.username} value={username} onChange={(v) => setUsername(v.toLowerCase().replace(/\s+/g, "-"))} autoComplete="username" placeholder={AUTH.placeholders.username} note={nameNote} maxLength={32} />
      <Field label={AUTH.fields.email} type="email" inputMode="email" value={email} onChange={setEmail} autoComplete="email" placeholder={AUTH.placeholders.email} />
      <PasswordField label={AUTH.fields.password} value={password} onChange={setPassword} autoComplete="new-password" note={password && password.length < 8 ? { tone: "muted", text: AUTH.passwordRule } : undefined} />
      <PasswordField label={AUTH.fields.confirm} value={confirm} onChange={setConfirm} autoComplete="new-password" note={mismatch ? { tone: "bad", text: AUTH.mismatch } : undefined} />
      <Submit working={phase.kind === "working"} label={AUTH.submitSignUp} />
      <Or />
      <GoogleButton onClick={onGoogle} disabled={phase.kind === "working"} />
      <ErrorLine phase={phase} />
    </form>
  );
}

function ForgotForm({ phase, setPhase, onBack }: FormProps & { onBack: () => void }) {
  const [identifier, setIdentifier] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier.trim().length < 3) return setPhase({ kind: "error", message: "Your username or email, please." });
    setPhase({ kind: "working" });
    const r = await post("/api/auth/forgot", { identifier });
    setPhase(r.ok ? { kind: "sent" } : { kind: "error", message: r.error! });
  };
  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3 text-left" noValidate>
      <Field label={AUTH.fields.identifier} value={identifier} onChange={setIdentifier} autoComplete="username" placeholder={AUTH.placeholders.identifier} />
      <Submit working={phase.kind === "working"} label={AUTH.submitForgot} />
      <button type="button" onClick={onBack} className="min-h-11 text-[0.92rem] italic text-ink/60 hover:text-ink">
        ← {AUTH.back}
      </button>
      <ErrorLine phase={phase} />
    </form>
  );
}

function Sent({ mode, email, onBack }: { mode: Mode; email?: string; onBack: () => void }) {
  return (
    <div className="mt-7">
      {mode === "signUp" && email ? (
        <>
          <p className="text-[1.05rem]">{AUTH.sentSignUpTitle}</p>
          <p className="mt-1 break-all font-caps tracking-[0.06em] text-rubric">{email}</p>
          <p className="mt-3 text-[0.95rem] italic text-ink/65">{AUTH.sentSignUp}</p>
        </>
      ) : (
        <p className="text-[1.02rem] italic text-ink/75">{AUTH.sentForgot}</p>
      )}
      <button type="button" onClick={onBack} className="mt-5 min-h-11 text-[0.92rem] italic text-ink/60 hover:text-ink">
        ← {AUTH.back}
      </button>
    </div>
  );
}

/* ---------------- small parts ---------------- */

type Note = { tone: "good" | "bad" | "muted"; text: string };

function Field({ label, value, onChange, note, type = "text", ...rest }: { label: string; value: string; onChange: (v: string) => void; note?: Note; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-ink/60">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={note ? `${id}-note` : undefined}
        className="lamp-input"
        spellCheck={false}
        autoCapitalize="none"
        {...rest}
      />
      <NoteLine id={`${id}-note`} note={note} />
    </div>
  );
}

function PasswordField({ label, value, onChange, autoComplete, note }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string; note?: Note }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-caps text-[0.66rem] uppercase tracking-[0.16em] text-ink/60">
        {label}
      </label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} maxLength={72} aria-describedby={note ? `${id}-note` : undefined} className="lamp-input w-full pr-12" />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? AUTH.hide : AUTH.show} aria-pressed={show} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/45 transition-colors hover:text-ink">
          <EyeMark open={show} />
        </button>
      </div>
      <NoteLine id={`${id}-note`} note={note} />
    </div>
  );
}

function NoteLine({ id, note }: { id: string; note?: Note }) {
  return (
    <AnimatePresence initial={false} mode="wait">
      {note && (
        <motion.p
          id={id}
          key={note.text}
          className={`text-[0.88rem] italic leading-snug ${note.tone === "good" ? "text-[#2f4a22]" : note.tone === "bad" ? "text-rubric" : "text-ink/65"}`}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.3 }}
        >
          {note.text}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function Submit({ working, label }: { working: boolean; label: string }) {
  return (
    <button type="submit" className="ink-button mt-1" disabled={working}>
      {working ? AUTH.working : label}
    </button>
  );
}

function Or() {
  return (
    <div className="my-1 flex items-center gap-3 text-[0.8rem] italic text-ink/45">
      <span className="h-px flex-1 bg-ink/15" />
      {AUTH.or}
      <span className="h-px flex-1 bg-ink/15" />
    </div>
  );
}

function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" onClick={onClick} className="ink-button ink-button--quiet inline-flex items-center justify-center gap-2" disabled={disabled}>
      <GoogleMark /> {AUTH.google}
    </button>
  );
}

function ErrorLine({ phase }: { phase: Phase }) {
  return (
    <AnimatePresence>
      {phase.kind === "error" && (
        <motion.p role="alert" className="text-center text-[0.95rem] italic text-rubric" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {phase.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function EyeMark({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.6" />
      {!open && <path d="M4 20 20 4" />}
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#2e2418" fillOpacity="0.8" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z" />
    </svg>
  );
}
