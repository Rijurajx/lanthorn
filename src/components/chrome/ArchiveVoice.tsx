"use client";

/** One line from the Archive, settling in word by word and fading after a few seconds. */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useUI } from "@/store/ui";

export function ArchiveVoice() {
  const voice = useUI((s) => s.voice);
  const clearVoice = useUI((s) => s.clearVoice);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!voice) return;
    const t = window.setTimeout(() => clearVoice(voice.id), voice.seconds * 1000);
    return () => window.clearTimeout(t);
  }, [voice, clearVoice]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[12vh] z-50 flex justify-center px-6 sm:bottom-[14vh]"
    >
      <AnimatePresence mode="wait">
        {voice && (
          <motion.p
            key={voice.id}
            className="max-w-[34ch] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(8,12,17,0.92)_0%,rgba(8,12,17,0.75)_45%,transparent_72%)] px-12 py-6 text-center text-[1.15rem] italic leading-snug text-parchment [text-shadow:0_0_18px_rgba(12,17,24,1)] sm:text-[1.35rem]"
            initial="hidden"
            animate="shown"
            exit={{ opacity: 0, filter: "blur(6px)", y: -6, transition: { duration: 1.1, ease: [0.22, 0.61, 0.36, 1] } }}
            variants={{ shown: { transition: { staggerChildren: reduce ? 0 : 0.085 } } }}
          >
            {voice.text.split(" ").map((word, i) => (
              <motion.span
                key={i}
                className="inline-block whitespace-pre"
                variants={{
                  hidden: { opacity: 0, filter: reduce ? "none" : "blur(6px)", y: reduce ? 0 : 3 },
                  shown: { opacity: 1, filter: "blur(0px)", y: 0, transition: { duration: 0.9, ease: [0.22, 0.61, 0.36, 1] } },
                }}
              >
                {word + " "}
              </motion.span>
            ))}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
