/**
 * The small hand-drawn mark for each kind of map: mountains, forest, ruins, sea, stars, city.
 * Used on a lore's banner, in the editor, and as the places on its Chart.
 * Drawn in currentColor so it takes the ink around it.
 */

import type { LoreMood } from "@/lib/ascent";

export function moodPath(mood: LoreMood): string {
  switch (mood) {
    case "mountains":
      return "M2 20 L9 7 L13 13 L16 9 L22 20 M9 7 L10.5 11 M16 9 L17 12";
    case "forest":
      return "M12 3 C8 7 6 10 7 13 C7.5 15 10 16 12 15.5 C14 16 16.5 15 17 13 C18 10 16 7 12 3 Z M12 15.5 V21 M9 21 H15";
    case "ruins":
      return "M3 21 H21 M5 21 V9 M9 21 V11 M15 21 V9 M19 21 V13 M4 8 H11 M14 8 H20";
    case "sea":
      return "M2 9 C4 7 6 7 8 9 C10 11 12 11 14 9 C16 7 18 7 20 9 M2 15 C4 13 6 13 8 15 C10 17 12 17 14 15 C16 13 18 13 20 15";
    case "stars":
      return "M12 2 L13.6 9.4 L21 12 L13.6 14.6 L12 22 L10.4 14.6 L3 12 L10.4 9.4 Z";
    case "city":
      return "M3 21 V12 H7 V21 M7 21 V6 H12 V21 M12 21 V9 H17 V21 M17 21 V14 H21 V21 M2 21 H22 M9 9 H10 M9 12 H10 M14 12 H15";
  }
}

export function MoodGlyph({ mood, size = 24, className }: { mood: LoreMood; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <g filter="url(#ink-rough)">
        <path d={moodPath(mood)} />
      </g>
    </svg>
  );
}
