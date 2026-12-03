"use client";

/** At the foot of a Folio: at most three small inked pointers. Never a long list. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LIMITS, rankAtLeast } from "@/config/archive";
import { LINES } from "@/content/strings";
import { audio } from "@/lib/audio";
import { whisperedDoors, type Door } from "@/lib/doors";
import { folioHref } from "@/lib/routes";
import { randomTitle } from "@/lib/wiki";
import { useArchive, useRank } from "@/store/archive";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { ScriptText } from "@/components/script/ScriptText";
import { DoorPointer, FlameMark, SealMark } from "@/components/chrome/Icons";
import { useRouter } from "next/navigation";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function WhisperedDoors({ title, depth }: { title: string; depth: number }) {
  const rank = useRank();
  const hydrated = useHydrated();
  const router = useRouter();
  const [doors, setDoors] = useState<Door[] | null>(null);
  const open = rankAtLeast(rank, "acolyte");

  useEffect(() => {
    if (!hydrated || !open) return;
    let alive = true;
    whisperedDoors(title, depth, useArchive.getState().progress)
      .then((d) => alive && setDoors(d))
      .catch(() => alive && setDoors([]));
    return () => {
      alive = false;
    };
  }, [hydrated, open, title, depth]);

  if (!open) return null;

  const limitedDepth = !rankAtLeast(rank, "warden");
  const wander = async () => {
    audio.play("folio");
    try {
      // Below Warden, The Wander keeps to the Chambers (docs/04 section 3.6).
      if (rankAtLeast(rank, "warden")) router.push(folioHref(await randomTitle(), { depth: 1 }));
      else router.push("/wander");
    } catch {
      router.push("/wander");
    }
  };

  return (
    <nav aria-label="Whispered Doors" className="mt-12 border-t border-ink/15 pt-7">
      <div className="mb-5 flex justify-center">
        <ScriptText label="whisperedDoors" tone="paper" className="text-[0.95rem] text-ink/75" />
      </div>
      {doors === null ? (
        <div className="flex justify-center gap-4" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-10 w-36 animate-pulse rounded-[2px] bg-ink/[0.06]" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      ) : doors.length === 0 ? (
        <div className="flex flex-col items-center gap-3">
          <p className="italic text-ink/60">{LINES.doorsEnd}</p>
          <button type="button" onClick={wander} className="folio-chip">
            <ScriptText label="wander" tone="paper" hint={false} className="text-[0.95rem]" />
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {doors.slice(0, LIMITS.whisperedDoors).map((d, i) => {
            const sealedHere = !d.curated && limitedDepth && d.depth > LIMITS.undervaultStepsAtAcolyte;
            return (
              <motion.li
                key={d.title}
                initial={{ opacity: 0, x: -8, filter: "blur(3px)" }}
                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
              >
                {sealedHere ? (
                  <span className="flex min-h-14 items-center gap-2 rounded-[2px] px-3 py-2 text-ink/45 ring-1 ring-ink/10" title={LINES.sealed}>
                    <SealMark size={18} />
                    <span className="text-[0.98rem] leading-snug">{d.title}</span>
                  </span>
                ) : (
                  <Link
                    href={folioHref(d.title, { depth: d.depth, door: true })}
                    onClick={() => audio.play("door")}
                    className="door-pointer group flex min-h-14 items-center gap-2 rounded-[2px] px-3 py-2 text-ink/80 ring-1 ring-ink/15 transition-[color,box-shadow,transform] duration-500 hover:-translate-y-0.5 hover:text-rubric hover:ring-rubric/35"
                  >
                    <span className="shrink-0 transition-transform duration-500 group-hover:translate-x-1">
                      <DoorPointer size={22} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[1.02rem] leading-snug">{d.title}</span>
                      <span className="text-[0.75rem] italic text-ink/50">
                        {d.kindled ? (
                          <span className="inline-flex items-center gap-1 text-ember">
                            <FlameMark size={12} /> kindled by a Keeper
                          </span>
                        ) : d.surprise ? (
                          LINES.surpriseDoor
                        ) : d.curated ? (
                          "into the Chambers"
                        ) : (
                          "deeper in"
                        )}
                      </span>
                    </span>
                  </Link>
                )}
              </motion.li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
