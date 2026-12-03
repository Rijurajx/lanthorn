"use client";

/**
 * A Folio paragraph with room in its margin (docs/04 section 3.9). From Acolyte, selecting text
 * in a paragraph, or the quill in its margin, offers "Write in the margin". One private note per
 * paragraph, up to 280 characters, in ink-blue italic. Beside the text on wide screens, below it
 * on small ones. Editable and erasable.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LIMITS, rankAtLeast } from "@/config/archive";
import { MARGINALIA } from "@/content/strings";
import { audio } from "@/lib/audio";
import { folioKey } from "@/lib/ascent";
import { useArchive, useRank } from "@/store/archive";
import { QuillMark } from "@/components/chrome/Icons";
import { FolioParagraph } from "./FolioView";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function MarginaliaParagraph({ title, index, text }: { title: string; index: number; text: string }) {
  const rank = useRank();
  const note = useArchive((s) => s.progress.marginalia[folioKey(title)]?.[index]);
  const setNote = useArchive((s) => s.setMarginalia);
  const erase = useArchive((s) => s.deleteMarginalia);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [offer, setOffer] = useState(false);
  const para = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const can = rankAtLeast(rank, "acolyte");

  // Selecting text inside this paragraph offers the quill.
  useEffect(() => {
    if (!can) return;
    const onSel = () => {
      const sel = window.getSelection();
      const inside = !!sel && !sel.isCollapsed && !!para.current && para.current.contains(sel.anchorNode);
      setOffer(inside && sel!.toString().trim().length > 2);
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [can]);

  useEffect(() => {
    if (editing) field.current?.focus();
  }, [editing]);

  const start = () => {
    setDraft(note?.text ?? "");
    setEditing(true);
    setOffer(false);
  };

  const keep = () => {
    if (!draft.trim()) return setEditing(false);
    setNote(title, index, draft);
    audio.play("quill");
    setEditing(false);
  };

  return (
    <div ref={para} className="marginalia-row group relative">
      <FolioParagraph text={text} dropCap={index === 0} />

      {can && !note && !editing && (
        <button
          type="button"
          onClick={start}
          aria-label={MARGINALIA.write}
          className={`margin-quill absolute -right-11 top-0 hidden h-10 w-10 place-items-center rounded-full text-ink-blue/60 transition duration-500 hover:text-ink-blue xl:grid ${offer ? "opacity-100" : "opacity-0 group-hover:opacity-70 focus-visible:opacity-100"}`}
        >
          <QuillMark size={22} />
        </button>
      )}

      <AnimatePresence>
        {offer && !editing && (
          <motion.button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={start}
            className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-ink/[0.06] px-3 text-[0.92rem] italic text-ink-blue ring-1 ring-ink-blue/25 xl:hidden"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <QuillMark size={16} /> {MARGINALIA.write}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {(note || editing) && (
          <motion.aside
            aria-label="Your note in the margin"
            className="marginalia"
            initial={{ opacity: 0, x: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {editing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  keep();
                }}
                className="flex flex-col gap-1.5"
              >
                <textarea
                  ref={field}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, LIMITS.marginaliaChars))}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditing(false);
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) keep();
                  }}
                  rows={3}
                  placeholder={MARGINALIA.placeholder}
                  aria-label={MARGINALIA.write}
                  className="w-full resize-none rounded-[2px] bg-ink-blue/[0.06] px-2 py-1.5 italic text-ink-blue placeholder:text-ink-blue/40 focus:outline-none"
                />
                <div className="flex items-center justify-between text-[0.78rem]">
                  <span className="text-ink/45">
                    {draft.length}/{LIMITS.marginaliaChars} · {MARGINALIA.private}
                  </span>
                  <span className="flex gap-3">
                    <button type="button" className="text-ink/55 hover:text-ink" onClick={() => setEditing(false)}>
                      {MARGINALIA.cancel}
                    </button>
                    <button type="submit" className="text-ink-blue underline-offset-2 hover:underline">
                      {MARGINALIA.save}
                    </button>
                  </span>
                </div>
              </form>
            ) : (
              note && (
                <>
                  <p className="italic leading-snug text-ink-blue">{note.text}</p>
                  <span className="mt-1 flex gap-3 text-[0.75rem] text-ink/45 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-xl:opacity-100">
                    <button type="button" onClick={start} className="hover:text-ink-blue">
                      {MARGINALIA.edit}
                    </button>
                    <button type="button" onClick={() => erase(title, index)} className="hover:text-rubric">
                      {MARGINALIA.remove}
                    </button>
                  </span>
                </>
              )
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
