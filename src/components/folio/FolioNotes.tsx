"use client";

/**
 * Notes left on a Folio by visitors who came before (comments). Private Marginalia stay private;
 * these are written for others. Taking the lamp is needed to leave one, and Scribes and above may write.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LIMITS, RANK_LABEL, RANKS, SOCIAL_MIN_RANK, rankAtLeast, type Rank } from "@/config/archive";
import { audio } from "@/lib/audio";
import { api, SocialError } from "@/lib/client/social";
import { useRank } from "@/store/archive";
import { useViewer } from "@/store/viewer";
import { ReportButton } from "@/components/social/ReportButton";

interface NoteView {
  id: string;
  body: string;
  createdAt: string;
  author: { handle: string; displayName: string; rank: string };
  mine: boolean;
}

const EASE = [0.22, 0.61, 0.36, 1] as const;

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 90) return "a moment ago";
  if (s < 3600) return `${Math.round(s / 60)} minutes ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hours ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long" });
}

export function FolioNotes({ title }: { title: string }) {
  const rank = useRank();
  const status = useViewer((s) => s.status);
  const openLamp = useViewer((s) => s.openLamp);
  const [notes, setNotes] = useState<NoteView[] | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const canWrite = rankAtLeast(rank, SOCIAL_MIN_RANK.leaveNote);

  useEffect(() => {
    let alive = true;
    api<{ notes: NoteView[] }>(`/api/notes?title=${encodeURIComponent(title)}`)
      .then((r) => alive && setNotes(r.notes))
      .catch(() => alive && setNotes([]));
    return () => {
      alive = false;
    };
  }, [title]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    try {
      const { note } = await api<{ note: NoteView }>("/api/notes", { method: "POST", json: { title, body } });
      setNotes((n) => [note, ...(n ?? [])]);
      setBody("");
      audio.play("quill");
    } catch (err) {
      setError(err instanceof SocialError ? err.message : "The ink would not take. Try once more.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (id: string) => {
    setNotes((n) => n?.filter((x) => x.id !== id) ?? null);
    await api(`/api/notes?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => undefined);
  };

  return (
    <section aria-label="Notes left by other visitors" className="mt-12 border-t border-ink/15 pt-8">
      <h2 className="text-center font-caps text-[0.75rem] uppercase tracking-[0.2em] text-ink/55">Notes left by those who came before</h2>

      <div className="mx-auto mt-6 max-w-[60ch]">
        {status === "signed" && canWrite ? (
          <form onSubmit={submit} className="flex flex-col gap-2">
            <label htmlFor="leave-note" className="sr-only">
              Leave a note for those who come after
            </label>
            <textarea
              id="leave-note"
              value={body}
              onChange={(e) => setBody(e.target.value.slice(0, LIMITS.marginaliaChars))}
              rows={2}
              placeholder="Leave a note for those who come after"
              className="resize-none rounded-[2px] bg-ink/[0.05] px-3 py-2.5 text-[1.02rem] italic text-ink-blue placeholder:text-ink/40 focus:bg-ink/[0.08] focus:outline-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink/45">
                {body.length}/{LIMITS.marginaliaChars}
              </span>
              <button type="submit" disabled={sending || !body.trim()} className="ink-button !min-h-10 disabled:opacity-40">
                {sending ? "Writing…" : "Leave it"}
              </button>
            </div>
            {error && <p role="alert" className="text-sm italic text-rubric">{error}</p>}
          </form>
        ) : status === "signed" ? (
          <p className="text-center text-[0.95rem] italic text-ink/55">Scribes and above may leave notes here. Read on, and the Archive will let you.</p>
        ) : status === "guest" ? (
          <p className="text-center text-[0.95rem] italic text-ink/55">
            <button type="button" onClick={() => openLamp(true)} className="text-rubric underline-offset-2 hover:underline">
              Take the lamp
            </button>{" "}
            to leave a note for those who come after.
          </p>
        ) : null}

        <ul className="mt-6 space-y-5">
          <AnimatePresence initial={false}>
            {notes?.map((n) => (
              <motion.li
                key={n.id}
                layout
                initial={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="group"
              >
                <p className="text-[1.04rem] italic leading-relaxed text-ink-blue">{n.body}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[0.82rem] text-ink/55">
                  <Link href={`/keeper/${n.author.handle}`} className="text-ink/75 underline-offset-2 hover:text-rubric hover:underline">
                    {n.author.displayName}
                  </Link>
                  <span>· {(RANKS as readonly string[]).includes(n.author.rank) ? RANK_LABEL[n.author.rank as Rank] : ""}</span>
                  <span>· {ago(n.createdAt)}</span>
                  {n.mine ? (
                    <button type="button" onClick={() => remove(n.id)} className="ml-1 text-ink/40 opacity-0 transition-opacity hover:text-rubric group-hover:opacity-100 focus-visible:opacity-100">
                      take it back
                    </button>
                  ) : (
                    <span className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [&_*]:!text-ink/45">
                      <ReportButton kind="note" targetId={n.id} />
                    </span>
                  )}
                </p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {notes && notes.length === 0 && <p className="mt-2 text-center text-[0.95rem] italic text-ink/45">No one has left a note here yet.</p>}
      </div>
    </section>
  );
}
