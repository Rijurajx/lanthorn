import type { Metadata } from "next";
import { ChartView } from "@/components/chart/ChartView";

export const metadata: Metadata = { title: "The Chart · Lanthorn" };

export default function Page() {
  return <ChartView />;
}
