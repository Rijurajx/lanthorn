import type { Metadata } from "next";
import { Suspense } from "react";
import { ScryingView } from "@/components/scrying/ScryingView";

export const metadata: Metadata = { title: "Scrying · Lanthorn" };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <ScryingView />
    </Suspense>
  );
}
