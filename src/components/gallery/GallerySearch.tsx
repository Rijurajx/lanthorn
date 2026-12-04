"use client";

/**
 * The Gallery's search: one quiet line of parchment under the header. Submitting lays out
 * Plates for that name in place of the feed; clearing returns to the feed exactly as it was.
 */

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GALLERY_SEARCH } from "@/content/strings";

export function GallerySearch({ active, onSeek, onClear }: { active: string | null; onSeek: (q: string) => void; onClear: () => void }) {
  const [q, setQ] = useState(active ?? "");
  const input = useRef<HTMLInputElement>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = q.trim().replace(/\s+/g, " ");
    if (clean.length < 2) return input.current?.focus();
    onSeek(clean);
    input.current?.blur();
  };
  const clear = () => {
    setQ("");
    onClear();
    input.current?.focus();
  };
  return (
    <form role="search" onSubmit={submit} className="group/search relative mt-7 w-full max-w-xl">
      <label htmlFor="gallery-search" className="sr-only">
        {GALLERY_SEARCH.label}
      </label>
      <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-parchment/45 transition-colors duration-500 group-focus-within/search:text-lantern">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
      </span>
      <input
        ref={input}
        id="gallery-search"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        maxLength={200}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && active && clear()}
        placeholder={GALLERY_SEARCH.placeholder}
        className="min-h-12 w-full rounded-full bg-parchment/[0.06] pl-11 pr-28 text-[1.05rem] text-parchment ring-1 ring-parchment/15 transition-[background-color,box-shadow] duration-500 placeholder:italic placeholder:text-parchment/40 focus:bg-parchment/[0.09] focus:outline-none focus-visible:outline-none focus:ring-lantern/45 focus:shadow-[0_0_28px_-6px_rgba(230,181,102,0.35)] [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute inset-y-1 right-1 flex items-center gap-1">
        <AnimatePresence>
          {(q || active) && (
            <motion.button
              type="button"
              onClick={clear}
              aria-label={GALLERY_SEARCH.clear}
              className="grid h-10 w-10 place-items-center rounded-full text-parchment/50 transition-colors hover:text-parchment"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25 }}
            >
              ×
            </motion.button>
          )}
        </AnimatePresence>
        <button type="submit" className="h-10 rounded-full bg-lantern/15 px-4 font-display text-[0.9rem] text-lantern ring-1 ring-lantern/30 transition-[background-color,transform] duration-300 hover:bg-lantern/25 active:scale-95">
          {GALLERY_SEARCH.submit}
        </button>
      </div>
    </form>
  );
}
