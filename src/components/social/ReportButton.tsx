"use client";

/** Report something unkind. Quiet, one step, in the Archive's voice. Three reports hide it. */

import { useState } from "react";
import { api } from "@/lib/client/social";
import { useViewer } from "@/store/viewer";

export function ReportButton({ kind, targetId, className = "" }: { kind: "note" | "cabinet" | "profile" | "letter"; targetId: string; className?: string }) {
  const status = useViewer((s) => s.status);
  const openLamp = useViewer((s) => s.openLamp);
  const [state, setState] = useState<"idle" | "asking" | "done">("idle");

  if (state === "done") return <span className={`text-sm italic text-parchment/45 ${className}`}>Noted. Thank you.</span>;
  if (state === "asking")
    return (
      <span className={`inline-flex items-center gap-3 text-sm italic ${className}`}>
        <span className="text-parchment/60">Report this as unkind?</span>
        <button
          type="button"
          className="text-[#e39a8c] underline-offset-2 hover:underline"
          onClick={async () => {
            try {
              await api("/api/report", { method: "POST", json: { kind, targetId } });
            } finally {
              setState("done");
            }
          }}
        >
          Report
        </button>
        <button type="button" className="text-parchment/50 hover:text-parchment" onClick={() => setState("idle")}>
          No
        </button>
      </span>
    );
  return (
    <button
      type="button"
      onClick={() => (status === "signed" ? setState("asking") : openLamp(true))}
      className={`min-h-11 text-sm italic text-parchment/40 transition-colors hover:text-parchment/70 ${className}`}
    >
      Report
    </button>
  );
}
