import type { Metadata } from "next";
import { LoreEditor } from "@/components/lore/LoreEditor";

export const metadata: Metadata = { title: "Amend a lore · Lanthorn" };

export default async function EditLorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LoreEditor id={id} />;
}
