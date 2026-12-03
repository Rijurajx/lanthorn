import type { Metadata } from "next";
import { ColophonView } from "@/components/colophon/ColophonView";

export const metadata: Metadata = { title: "The Colophon · Lanthorn" };

export default function Page() {
  return <ColophonView />;
}
