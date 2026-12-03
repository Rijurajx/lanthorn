import type { Metadata } from "next";
import { KeepersRoom } from "@/components/keeper/KeepersRoom";

export const metadata: Metadata = { title: "The Keeper's Room · Lanthorn" };

export default function Page() {
  return <KeepersRoom />;
}
