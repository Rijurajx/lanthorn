import type { Metadata } from "next";
import { RibbonRackView } from "@/components/ribbons/RibbonRackView";

export const metadata: Metadata = { title: "The Ribbon Rack · Lanthorn" };

export default function Page() {
  return <RibbonRackView />;
}
