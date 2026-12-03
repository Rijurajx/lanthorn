import type { Metadata } from "next";
import { StudyView } from "@/components/study/StudyView";

export const metadata: Metadata = { title: "The Study · Lanthorn" };

export default function Page() {
  return <StudyView />;
}
