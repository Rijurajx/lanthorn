"use client";

/** Composes the Folio with the features that live on it. */

import { FolioView } from "./FolioView";
import { FolioKeep } from "./FolioKeep";
import { FolioNotes } from "./FolioNotes";
import { WhisperedDoors } from "./WhisperedDoors";
import { MarginaliaParagraph } from "./MarginaliaParagraph";

export function FolioPage({ title, depth, viaDoor, viaGallery }: { title: string; depth: number; viaDoor: boolean; viaGallery?: boolean }) {
  return (
    <FolioView
      key={title}
      title={title}
      depth={depth}
      viaDoor={viaDoor}
      viaGallery={viaGallery}
      renderParagraph={(index, text, summary) => <MarginaliaParagraph title={summary.title} index={index} text={text} />}
      renderDoors={(summary, d) => <WhisperedDoors title={summary.title} depth={d} />}
      renderTools={(summary) => (
        <>
          <FolioKeep summary={summary} />
          <FolioNotes title={summary.title} />
        </>
      )}
    />
  );
}
