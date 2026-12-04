"use client";

/**
 * Choose real Wikipedia Folios by name: type, and the Archive offers titles that begin that way
 * (with Wikipedia's own one-line description). Chosen Folios sit above as small tags.
 * Used to write a lore and to make a star. Nothing here is generated: every title is Wikipedia's.
 * Keyboard: arrows move through the offers, Enter takes one, Backspace on an empty field lets the
 * last tag go.
 */

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PICKER } from "@/content/strings";
import { suggestTitles } from "@/lib/wiki";

export interface PickedFolio {
  title: string;
  line?: string;
}

export function FolioPicker({
  value,
  onChange,
  max,
  tone = "dark",
  label = PICKER.label,
}: {
  value: PickedFolio[];
  onChange: (v: PickedFolio[]) => void;
  max: number;
  tone?: "dark" | "paper";
  label?: string;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [offers, setOffers] = useState<{ title: string; description?: string }[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const full = value.length >= max;

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    let live = true;
    const t = window.setTimeout(async () => {
      const r = await suggestTitles(term).catch(() => []);
      if (!live) return;
      const taken = new Set(value.map((v) => v.title.toLowerCase()));
      setOffers(r.filter((o) => !taken.has(o.title.toLowerCase())));
      setActive(0);
      setOpen(true);
    }, 220);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q, value]);

  const take = (o: { title: string; description?: string }) => {
    if (full) return;
    onChange([...value, { title: o.title, line: o.description }]);
    setQ("");
    setOffers([]);
    setOpen(false);
    input.current?.focus();
  };

  const paper = tone === "paper";
  const shown = q.trim().length >= 2 && open ? offers : [];

  return (
    <div className="relative">
      <label htmlFor={id} className={`mb-1.5 block font-caps text-[0.66rem] uppercase tracking-[0.16em] ${paper ? "text-ink/60" : "text-parchment/55"}`}>
        {label} <span className="normal-case tracking-normal italic opacity-80">({value.length}/{max})</span>
      </label>

      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          <AnimatePresence initial={false}>
            {value.map((v) => (
              <motion.li key={v.title} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }}>
                <span className={`inline-flex items-center gap-1 rounded-full py-0.5 pl-3 pr-1 text-[0.9rem] ${paper ? "bg-ink/[0.07] text-ink ring-1 ring-ink/15" : "bg-parchment/[0.07] text-parchment/85 ring-1 ring-parchment/15"}`}>
                  {v.title}
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((x) => x.title !== v.title))}
                    aria-label={PICKER.remove(v.title)}
                    className={`grid h-7 w-7 place-items-center rounded-full transition-colors ${paper ? "text-ink/45 hover:bg-ink/10 hover:text-ink" : "text-parchment/45 hover:bg-parchment/10 hover:text-parchment"}`}
                  >
                    ×
                  </button>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <input
        ref={input}
        id={id}
        role="combobox"
        aria-expanded={shown.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={shown.length ? `${id}-o${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        disabled={full}
        value={q}
        maxLength={100}
        placeholder={full ? PICKER.full : PICKER.placeholder}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && shown.length) {
            e.preventDefault();
            setActive((a) => (a + 1) % shown.length);
          } else if (e.key === "ArrowUp" && shown.length) {
            e.preventDefault();
            setActive((a) => (a - 1 + shown.length) % shown.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (shown[active]) take(shown[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          } else if (e.key === "Backspace" && !q && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        className={paper ? "lamp-input w-full" : "min-h-12 w-full rounded-[2px] bg-parchment/[0.06] px-4 text-[1.02rem] text-parchment ring-1 ring-parchment/15 transition placeholder:italic placeholder:text-parchment/40 focus:bg-parchment/[0.09] focus:outline-none focus:ring-lantern/40 disabled:opacity-50"}
      />

      <AnimatePresence>
        {shown.length > 0 && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            className="absolute inset-x-0 top-full z-40 mt-1 max-h-72 overflow-y-auto rounded-[2px] bg-parchment py-1 text-left shadow-[0_18px_40px_-14px_rgba(0,0,0,0.9)] ring-1 ring-ink/15"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {shown.map((o, i) => (
              <li
                key={o.title}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  take(o);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-4 py-2 ${i === active ? "bg-ink/[0.08]" : ""}`}
              >
                <span className="block text-[1rem] text-ink">{o.title}</span>
                {o.description && <span className="block font-caps text-[0.6rem] uppercase tracking-[0.12em] text-ink/55">{o.description}</span>}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
