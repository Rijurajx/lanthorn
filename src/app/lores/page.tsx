import type { Metadata } from "next";
import { LoresIndex } from "@/components/lore/LoresIndex";

export const metadata: Metadata = { title: "The Lores · Lanthorn" };

export default function LoresPage() {
  return <LoresIndex />;
}
