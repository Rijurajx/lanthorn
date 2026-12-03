/**
 * The Constellation: eighteen stars a visitor can choose to tell the Archive what draws their eye.
 * Each star seeds the Gallery with a few Wikipedia titles; the recommender grows outward from them.
 * Names are original to Lanthorn. Hints are plain so the choice is never a puzzle.
 */

export interface Star {
  id: string;
  name: string;
  hint: string;
  seeds: string[];
}

export const STARS: Star[] = [
  { id: "alembic", name: "The Alembic", hint: "alchemy and the occult", seeds: ["Alchemy", "Hermeticism", "Astrology"] },
  { id: "serpent", name: "The Serpent", hint: "myths and monsters", seeds: ["Dragon", "Kraken", "Basilisk"] },
  { id: "fallen-tower", name: "The Fallen Tower", hint: "lost civilisations", seeds: ["Atlantis", "Indus Valley Civilisation", "Minoan civilization"] },
  { id: "astrolabe", name: "The Astrolabe", hint: "stars and the night sky", seeds: ["Astrolabe", "Constellation", "Halley's Comet"] },
  { id: "bestiary", name: "The Bestiary", hint: "strange creatures", seeds: ["Bestiary", "Cryptozoology", "Unicorn"] },
  { id: "compass", name: "The Compass", hint: "old maps and voyages", seeds: ["Age of Discovery", "Mappa mundi", "Northwest Passage"] },
  { id: "glyph", name: "The Glyph", hint: "ancient writing", seeds: ["Egyptian hieroglyphs", "Cuneiform", "Rosetta Stone"] },
  { id: "wisp", name: "The Wisp", hint: "ghosts and folklore", seeds: ["Ghost", "Will-o'-the-wisp", "Wild Hunt"] },
  { id: "illumination", name: "The Illumination", hint: "manuscripts and rare books", seeds: ["Illuminated manuscript", "Book of Kells", "Codex Gigas"] },
  { id: "drowned-bell", name: "The Drowned Bell", hint: "sea legends and shipwrecks", seeds: ["Flying Dutchman", "Mary Celeste", "Shipwreck"] },
  { id: "labyrinth", name: "The Labyrinth", hint: "puzzles and mathematics", seeds: ["Labyrinth", "Golden ratio", "Cicada 3301"] },
  { id: "veil", name: "The Veil", hint: "unexplained events", seeds: ["Dyatlov Pass incident", "Tunguska event", "Dancing plague of 1518"] },
  { id: "garden", name: "The Garden", hint: "herbs and old botany", seeds: ["Herbal", "Mandrake", "Hanging Gardens of Babylon"] },
  { id: "forge", name: "The Forge", hint: "ancient engineering", seeds: ["Roman engineering", "Damascus steel", "Greek fire"] },
  { id: "pyre", name: "The Pyre", hint: "witch trials and heresy", seeds: ["Salem witch trials", "Malleus Maleficarum", "Inquisition"] },
  { id: "healer", name: "The Healer", hint: "plagues and old medicine", seeds: ["Black Death", "Humorism", "Plague doctor costume"] },
  { id: "eclipse", name: "The Eclipse", hint: "calendars and time", seeds: ["Stonehenge", "Maya calendar", "Solar eclipse"] },
  { id: "throne", name: "The Empty Throne", hint: "forgotten kingdoms", seeds: ["Kingdom of Aksum", "Khmer Empire", "Great Zimbabwe"] },
];

export const STAR_BY_ID = new Map(STARS.map((s) => [s.id, s]));

export const MIN_STARS = 3;
