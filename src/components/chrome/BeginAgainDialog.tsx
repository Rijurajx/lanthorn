"use client";

/** Begin Again: resets all progress after a confirmation in the Archive's voice. */

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { LINES } from "@/content/strings";
import { useArchive } from "@/store/archive";
import { useUI } from "@/store/ui";

export function BeginAgainDialog() {
  const dialog = useUI((s) => s.dialog);
  const openDialog = useUI((s) => s.openDialog);
  const beginAgain = useArchive((s) => s.beginAgain);
  const router = useRouter();
  const stayRef = useRef<HTMLButtonElement>(null);
  const open = dialog === "beginAgain";

  useEffect(() => {
    if (!open) return;
    stayRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openDialog(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, openDialog]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="begin-again"
          className="fixed inset-0 z-[80] grid place-items-center bg-night/70 px-6 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => openDialog(null)}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="begin-again-text"
            className="paper relative w-full max-w-md rounded-[3px] px-8 py-9 text-center text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
            initial={{ y: 18, rotate: -0.6, opacity: 0, filter: "blur(4px)" }}
            animate={{ y: 0, rotate: -0.3, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: 10, opacity: 0, filter: "blur(3px)" }}
            transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <p id="begin-again-text" className="text-[1.2rem] leading-relaxed">
              {LINES.beginAgainConfirm}
            </p>
            <div className="mt-7 flex justify-center gap-4">
              <button
                type="button"
                className="ink-button"
                onClick={() => {
                  beginAgain();
                  try {
                    sessionStorage.removeItem("lanthorn.reached");
                  } catch {}
                  openDialog(null);
                  router.push("/");
                  window.setTimeout(() => window.location.reload(), 350);
                }}
              >
                {LINES.beginAgainForget}
              </button>
              <button ref={stayRef} type="button" className="ink-button ink-button--quiet" onClick={() => openDialog(null)}>
                {LINES.beginAgainStay}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
