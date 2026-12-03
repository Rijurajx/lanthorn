"use client";

/** Composes the Folio with the features that live on it. Later phases add their slots here. */

import { FolioView } from "./FolioView";

export function FolioPage({ title, depth, viaDoor }: { title: string; depth: number; viaDoor: boolean }) {
  return <FolioView key={title} title={title} depth={depth} viaDoor={viaDoor} />;
}
