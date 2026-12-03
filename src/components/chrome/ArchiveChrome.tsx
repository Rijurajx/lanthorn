"use client";

/**
 * Minimal chrome in the corners (docs/04 sections 3.1 and 3.11):
 * - top left: the lantern mark, one move back to the Threshold
 * - bottom right: Hush, Clear Sight, Begin Again, the Colophon
 * Hand-drawn, quiet, low contrast. Touch targets at least 44px.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { useArchive } from "@/store/archive";
import { useUI } from "@/store/ui";
import { audio } from "@/lib/audio";
import { ScriptText } from "@/components/script/ScriptText";
import type { LabelKey } from "@/content/strings";
import { ClearSightMark, HourglassMark, HushMark, LanternMark, QuillMark } from "./Icons";

function CornerButton({
  label,
  onClick,
  href,
  pressed,
  children,
}: {
  label: LabelKey;
  onClick?: () => void;
  href?: string;
  pressed?: boolean;
  children: ReactNode;
}) {
  const inner = (
    <>
      <span className="grid h-11 w-11 place-items-center rounded-full text-parchment/55 transition duration-500 ease-out group-hover:-translate-y-0.5 group-hover:text-lantern group-focus-visible:text-lantern group-active:scale-95">
        {children}
      </span>
      <ScriptText
        label={label}
        className="pointer-events-none absolute bottom-full mb-1 text-[0.72rem] text-parchment/70 opacity-0 transition-[opacity,transform] duration-500 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
        hint
      />
    </>
  );
  const cls = "group relative flex flex-col items-center outline-none";
  if (href)
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function ArchiveChrome() {
  const reachActive = useUI((s) => s.reachActive);
  const openDialog = useUI((s) => s.openDialog);
  const hush = useArchive((s) => s.settings.hush);
  const clearSight = useArchive((s) => s.settings.clearSight);
  const setHush = useArchive((s) => s.setHush);
  const setClearSight = useArchive((s) => s.setClearSight);
  const pathname = usePathname();
  const atHome = pathname === "/";

  return (
    <AnimatePresence>
      {!reachActive && (
        <motion.div
          key="chrome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 1.2, duration: 1.4 } }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          className="pointer-events-none fixed inset-0 z-[60]"
        >
          <div className="pointer-events-auto absolute left-3 top-3 sm:left-5 sm:top-5">
            {atHome ? (
              <span className="grid h-11 w-11 place-items-center text-lantern/80" aria-hidden>
                <LanternMark size={30} />
              </span>
            ) : (
              <CornerButton label="threshold" href="/">
                <LanternMark size={30} />
              </CornerButton>
            )}
          </div>

          <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night via-night/75 to-transparent sm:hidden" />
          <nav
            aria-label="Settings"
            className="pointer-events-auto absolute bottom-2 right-2 flex items-end gap-0.5 sm:bottom-4 sm:right-4 sm:gap-1.5"
          >
            <CornerButton
              label="hush"
              pressed={hush}
              onClick={() => {
                audio.unlock();
                setHush(!hush);
              }}
            >
              <HushMark muted={hush} />
            </CornerButton>
            <CornerButton label="clearSight" pressed={clearSight} onClick={() => setClearSight(!clearSight)}>
              <ClearSightMark on={clearSight} />
            </CornerButton>
            <CornerButton label="beginAgain" onClick={() => openDialog("beginAgain")}>
              <HourglassMark />
            </CornerButton>
            <CornerButton label="colophon" href="/colophon">
              <QuillMark />
            </CornerButton>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
