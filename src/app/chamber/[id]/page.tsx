import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CHAMBERS, CHAMBER_ORDER, type ChamberId } from "@/content/chambers";
import { LABELS } from "@/content/strings";
import { ChamberView } from "@/components/chamber/ChamberView";

export function generateStaticParams() {
  return CHAMBER_ORDER.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = CHAMBERS[id as ChamberId];
  return { title: c ? `${LABELS[c.label].text} · Lanthorn` : "Lanthorn" };
}

export default async function ChamberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(id in CHAMBERS)) notFound();
  return <ChamberView id={id as ChamberId} />;
}
