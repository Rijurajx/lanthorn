import type { Metadata } from "next";
import { LoreEditor } from "@/components/lore/LoreEditor";

export const metadata: Metadata = { title: "Write a lore · Lanthorn" };

export default function NewLorePage() {
  return <LoreEditor />;
}
