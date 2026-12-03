import type { Metadata } from "next";
import { GalleryView } from "@/components/gallery/GalleryView";

export const metadata: Metadata = { title: "The Gallery · Lanthorn" };

export default function Page() {
  return <GalleryView />;
}
