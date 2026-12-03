"use client";

/** Place a Folio in a Cabinet (a collection, like a board). Create one in place if none fits. */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { audio } from "@/lib/audio";
import { folioKey } from "@/lib/ascent";
import { useArchive, type CabinetCard } from "@/store/archive";

export function CabinetPicker({ card, open, onClose, align = "right" }: { card: CabinetCard; open: boolean; onClose: () => void; align?: "left" | "right" }) {
  const cabinets = useArchive((s) => s.progress.cabinets);
  const toggleInCabinet = useArchive((s) => s.toggleInCabinet);
  const createCabinet = useArchive((s) => s.createCabinet);
  const [name, setName] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const key = folioKey(card.title);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && onClose();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => (cabinets.length ? box.current?.querySelector<HTMLElement>("button")?.focus() : input.current?.focus()), 60);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose, cabinets.length]);

  const create = () => {
    const id = createCabinet(name || "A cabinet of curiosities");
    toggleInCabinet(id, card);
    audio.play("ribbon");
    setName("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={box}
          role="dialog"
          aria-label="Place in a Cabinet"
          className={`paper absolute bottom-full z-30 mb-2 w-64 rounded-[3px] p-3 text-left text-ink shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)] ${align === "right" ? "right-0" : "left-0"}`}
          initial={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 4, scale: 0.98, filter: "blur(2px)" }}
          transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-caps mb-2 text-[0.68rem] uppercase tracking-[0.16em] text-ink/60">Place in a Cabinet</p>
          {cabinets.length > 0 && (
            <ul className="mb-2 max-h-48 space-y-0.5 overflow-y-auto">
              {cabinets.map((c) => {
                const has = c.items.some((i) => i.key === key);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        const placed = toggleInCabinet(c.id, card);
                        if (placed) audio.play("ribbon");
                      }}
                      className="flex min-h-10 w-full items-center justify-between gap-2 rounded-[2px] px-2 text-left transition-colors hover:bg-ink/[0.06]"
                      aria-pressed={has}
                    >
                      <span className="truncate">{c.name}</span>
                      <span className={`text-sm transition-colors ${has ? "text-rubric" : "text-ink/30"}`}>{has ? "placed" : `${c.items.length}`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <form
            className="flex gap-2 border-t border-ink/15 pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
          >
            <input
              ref={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="A new cabinet"
              aria-label="Name a new Cabinet"
              className="min-h-10 min-w-0 flex-1 rounded-[2px] bg-ink/[0.06] px-2 text-[0.95rem] placeholder:italic placeholder:text-ink/40 focus:bg-ink/[0.09] focus:outline-none"
            />
            <button type="submit" className="ink-button !min-h-10 !px-3 !text-[0.72rem]">
              Make
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
