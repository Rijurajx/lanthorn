"use client";

/**
 * Home: The Reach, then the Threshold.
 * First visit: the full Reach. Returning: about two seconds, Escape skips.
 * Within one browser session the Reach plays once; coming back home goes straight to the room.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/components/providers/ArchiveProvider";
import { Reach } from "@/components/reach/Reach";
import { Threshold, greetingFor } from "@/components/threshold/Threshold";

const SESSION_KEY = "lanthorn.reached";

type Stage = "waiting" | "reach" | "both" | "threshold";

function reachedThisSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function HomeExperience() {
  const hydrated = useHydrated();
  const rank = useRank();
  const seenReach = useArchive((s) => s.settings.seenReach);
  const markReachSeen = useArchive((s) => s.markReachSeen);
  const setReachActive = useUI((s) => s.setReachActive);
  const [override, setOverride] = useState<Stage | null>(null);

  // Decided once, the moment memory is available. Later changes to rank must not restart the Reach.
  const initial = useMemo(() => {
    if (!hydrated) return null;
    if (reachedThisSession()) return { stage: "threshold" as Stage, quick: false, greeting: null };
    return { stage: "reach" as Stage, quick: seenReach, greeting: greetingFor(!seenReach, rank) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const stage: Stage = override ?? initial?.stage ?? "waiting";

  useEffect(() => {
    setReachActive(stage === "reach");
  }, [stage, setReachActive]);
  useEffect(() => () => setReachActive(false), [setReachActive]);

  const onDrawBack = useCallback(() => {
    setOverride("both");
    setReachActive(false);
  }, [setReachActive]);

  const onDone = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
    markReachSeen();
    setOverride("threshold");
  }, [markReachSeen]);

  return (
    <>
      {(stage === "both" || stage === "threshold") && (
        <Threshold arriving={stage === "both"} greeting={initial?.greeting ?? null} />
      )}
      {(stage === "reach" || stage === "both") && (
        <Reach quick={initial?.quick ?? false} onDrawBack={onDrawBack} onDone={onDone} />
      )}
      {stage === "waiting" && <div className="fixed inset-0 bg-night" aria-hidden />}
    </>
  );
}
