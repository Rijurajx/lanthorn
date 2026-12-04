import type { Metadata } from "next";
import { LoreWall } from "@/components/lore/LoreWall";

export const metadata: Metadata = { title: "A lore · Lanthorn" };

export default async function LorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LoreWall id={id} />;
}
