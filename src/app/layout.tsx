import type { Metadata, Viewport } from "next";
import {
  Uncial_Antiqua,
  IM_Fell_English,
  IM_Fell_English_SC,
  Noto_Sans_Runic,
} from "next/font/google";
import "./globals.css";
import { ArchiveProvider } from "@/components/providers/ArchiveProvider";
import { AudioBridge } from "@/components/providers/AudioBridge";
import { InkDefs } from "@/components/svg/InkDefs";
import { Lantern } from "@/components/lantern/Lantern";
import { ArchiveChrome } from "@/components/chrome/ArchiveChrome";
import { ArchiveVoice } from "@/components/chrome/ArchiveVoice";
import { BeginAgainDialog } from "@/components/chrome/BeginAgainDialog";
import { RankUpMoment } from "@/components/rank/RankUpMoment";
import { SyncBridge } from "@/components/providers/SyncBridge";
import { TakeTheLamp } from "@/components/chrome/TakeTheLamp";
import { StairPanel } from "@/components/judge/StairPanel";
import { RiteRunner } from "@/components/judge/RiteRunner";
import { Suspense } from "react";

const display = Uncial_Antiqua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Small capitals face for labels, attributions and hints. Same Fell family as the body.
const caps = IM_Fell_English_SC({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-caps",
  display: "swap",
});

// Placeholder for the invented script until the real glyphs are drawn.
const script = Noto_Sans_Runic({
  weight: "400",
  subsets: ["runic"],
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lanthorn",
  description: "An archive kept by lamplight.",
};

export const viewport: Viewport = {
  themeColor: "#0c1118",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${caps.variable} ${script.variable}`}
    >
      <body>
        <InkDefs />
        <ArchiveProvider>
          {children}
          <Lantern />
          <ArchiveChrome />
          <ArchiveVoice />
          <BeginAgainDialog />
          <RankUpMoment />
          <AudioBridge />
          <TakeTheLamp />
          <StairPanel />
          <RiteRunner />
          <Suspense fallback={null}>
            <SyncBridge />
          </Suspense>
        </ArchiveProvider>
      </body>
    </html>
  );
}
