import type { Metadata } from "next";
import { CabinetView } from "@/components/study/CabinetView";

export const metadata: Metadata = { title: "A Cabinet · Lanthorn" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CabinetView id={id} />;
}
