"use client";

/** Keep Watch over another visitor (follow). Their public cabinets then reach your Gallery. */

import { useState } from "react";
import { motion } from "motion/react";
import { audio } from "@/lib/audio";
import { api } from "@/lib/client/social";
import { useViewer } from "@/store/viewer";

export function KeepWatchButton({ handle, initial, isSelf }: { handle: string; initial: boolean; isSelf: boolean }) {
  const status = useViewer((s) => s.status);
  const openLamp = useViewer((s) => s.openLamp);
  const [watching, setWatching] = useState(initial);
  const [busy, setBusy] = useState(false);
  if (isSelf) return null;

  const toggle = async () => {
    if (status !== "signed") return openLamp(true);
    setBusy(true);
    const next = !watching;
    setWatching(next);
    try {
      await api("/api/follow", { method: "POST", json: { handle, watch: next } });
      if (next) audio.play("candle");
    } catch {
      setWatching(!next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={watching}
      whileTap={{ scale: 0.97 }}
      className={watching ? "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-lantern ring-1 ring-lantern/40 transition hover:bg-lantern/10" : "lantern-button"}
    >
      {watching ? "You keep watch" : "Keep Watch"}
    </motion.button>
  );
}
