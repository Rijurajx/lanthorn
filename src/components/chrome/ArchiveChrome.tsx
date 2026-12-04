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

function PlaceLink({ href, label, active, children }: { href: string; label: LabelKey; active: boolean; children: ReactNode }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className="group relative flex flex-col items-center outline-none">
      <span
        className={`grid h-11 w-11 place-items-center rounded-full transition duration-500 ease-out group-hover:-translate-y-0.5 group-hover:text-lantern group-focus-visible:text-lantern group-active:scale-95 ${
          active ? "text-lantern" : "text-parchment/55"
        }`}
      >
        {children}
      </span>
      <ScriptText
        label={label}
        className="pointer-events-none absolute top-full mt-0.5 text-[0.72rem] text-parchment/70 opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </Link>
  );
}

function GalleryMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
      <g filter="url(#ink-rough)">
        <rect x="4" y="5" width="10" height="13" />
        <rect x="18" y="5" width="10" height="8" />
        <rect x="4" y="21" width="10" height="7" />
        <rect x="18" y="16" width="10" height="12" />
      </g>
    </svg>
  );
}

function StudyMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden>
      <g filter="url(#ink-rough)">
        <path d="M5 27h22" />
        <path d="M8 27V12l8-6 8 6v15" />
        <path d="M13 27v-7h6v7" />
        <circle cx="16" cy="13.5" r="2" fill="var(--lantern-gold)" stroke="none" />
      </g>
    </svg>
  );
}

export function ArchiveChrome() {
  const reachActive = useUI((s) => s.reachActive);
  const openDialog = useUI((s) => s.openDialog);
  const hush = useArchive((s) => s.settings.hush);
  const clearSight = useArchive((s) => s.settings.clearSight);
  const setHush = useArchive((s) => s.setHush);
  const setClearSight = useArchive((s) => s.setClearSight);
  const hung = useArchive((s) => s.settings.light === "hung");
  const setLight = useArchive((s) => s.setLight);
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

          <nav aria-label="Places" className="pointer-events-auto absolute right-2 top-3 flex items-start gap-0.5 sm:right-4 sm:top-5 sm:gap-1.5">
            <PlaceLink href="/gallery" label="gallery" active={pathname.startsWith("/gallery")}>
              <GalleryMark />
            </PlaceLink>
            <PlaceLink href="/study" label="study" active={pathname.startsWith("/study") || pathname.startsWith("/cabinet")}>
              <StudyMark />
            </PlaceLink>
          </nav>

          {!atHome && (
            <>
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night via-night/75 to-transparent sm:h-20 sm:via-night/40" />
              <div aria-hidden className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-night/85 to-transparent" />
            </>
          )}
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
            <CornerButton label={hung ? "lanternHung" : "lanternCarried"} pressed={!hung} onClick={() => setLight(hung ? "carried" : "hung")}>
              <LanternMark size={20} />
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
