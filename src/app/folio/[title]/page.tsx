import type { Metadata } from "next";
import { titleFromSlug } from "@/lib/routes";
import { FolioPage } from "@/components/folio/FolioPage";

type Params = Promise<{ title: string }>;
type Search = Promise<{ d?: string; via?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { title } = await params;
  return { title: `${titleFromSlug(title)} · Lanthorn` };
}

export default async function Page({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { title } = await params;
  const { d, via } = await searchParams;
  const depth = Math.max(0, Math.min(40, Number.parseInt(d ?? "0", 10) || 0));
  return <FolioPage title={titleFromSlug(title)} depth={depth} viaDoor={via === "door"} viaGallery={via === "gallery"} />;
}
