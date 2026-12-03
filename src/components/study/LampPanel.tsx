"use client";

/**
 * The account corner of the Study. A guest sees a quiet invitation to take the lamp.
 * A signed-in visitor can name themselves, write a line about who they are, find their
 * public page, and put the lamp down.
 */

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { api, SocialError, type ProfileView } from "@/lib/client/social";
import { useViewer } from "@/store/viewer";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function LampPanel() {
  const status = useViewer((s) => s.status);
  const profile = useViewer((s) => s.profile);
  const openLamp = useViewer((s) => s.openLamp);
  const signOut = useViewer((s) => s.signOut);
  const setProfile = useViewer((s) => s.setProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ displayName: "", handle: "", bio: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (status === "unknown") return <div className="h-16" aria-hidden />;

  if (status === "guest" || !profile)
    return (
      <motion.div
        className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-3 rounded-[3px] px-6 py-5 text-center ring-1 ring-parchment/10"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <p className="italic text-parchment/70">Your memory lives in this browser. Take the lamp and the Archive will know you anywhere, and others may see your Cabinets.</p>
        <button type="button" className="lantern-button" onClick={() => openLamp(true)}>
          Take the Lamp
        </button>
      </motion.div>
    );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { profile: p } = await api<{ profile: ProfileView }>("/api/me", { method: "PATCH", json: form });
      setProfile({ ...profile, ...p });
      setEditing(false);
    } catch (err) {
      setError(err instanceof SocialError ? err.message : "That would not keep. Try once more.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div className="mx-auto mt-8 max-w-xl text-center" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
      <AnimatePresence mode="wait" initial={false}>
        {editing ? (
          <motion.form key="edit" onSubmit={save} className="flex flex-col gap-3 text-left" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Field label="Your name">
              <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} maxLength={60} className="field" required />
            </Field>
            <Field label="How others find you" hint="letters, numbers and dashes">
              <div className="flex items-center gap-1 rounded-[2px] bg-parchment/[0.07] pl-3">
                <span className="text-parchment/40">/keeper/</span>
                <input value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value.toLowerCase() })} maxLength={32} pattern="[a-z0-9][a-z0-9-]{1,30}[a-z0-9]" className="field !bg-transparent !pl-0" required />
              </div>
            </Field>
            <Field label="A line about you" hint="optional">
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={280} rows={2} className="field resize-none py-2" />
            </Field>
            {error && <p role="alert" className="italic text-[#e39a8c]">{error}</p>}
            <div className="mt-1 flex justify-center gap-4">
              <button type="submit" disabled={saving} className="lantern-button">
                {saving ? "Keeping…" : "Keep"}
              </button>
              <button type="button" className="quiet-link" onClick={() => setEditing(false)}>
                Leave it
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-2xl text-parchment">{profile.displayName}</p>
            <p className="mt-0.5 font-caps text-[0.75rem] tracking-[0.14em] text-parchment/50">/keeper/{profile.handle}</p>
            {profile.bio && <p className="mx-auto mt-3 max-w-[44ch] italic text-parchment/70">{profile.bio}</p>}
            <p className="mt-3 text-sm italic text-parchment/50">
              Watched over by {profile.watchers ?? 0} · keeping watch over {profile.watching ?? 0}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1">
              <button
                type="button"
                className="quiet-link"
                onClick={() => {
                  setForm({ displayName: profile.displayName, handle: profile.handle, bio: profile.bio });
                  setEditing(true);
                }}
              >
                Name yourself
              </button>
              <Link href={`/keeper/${profile.handle}`} className="quiet-link inline-flex items-center">
                Your page as others see it
              </Link>
              <button type="button" className="quiet-link" onClick={() => void signOut()}>
                Put the lamp down
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-parchment/70">
        {label} {hint && <span className="italic text-parchment/40">({hint})</span>}
      </span>
      {children}
    </label>
  );
}
