import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartMaps } from "@/components/chart/ChartMaps";

export const metadata: Metadata = { title: "The Chart · Lanthorn" };

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <ChartMaps />
    </Suspense>
  );
}
