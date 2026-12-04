/**
 * The Constellation: stars a visitor can choose to tell the Archive what draws their eye.
 * Each star seeds the Gallery with a few Wikipedia titles; the recommender grows outward from them.
 * Stars are grouped into houses (genres). Visitors may also make their own stars (see
 * `CustomStar` in lib/ascent), which behave exactly like these.
 * Names are original to Lanthorn. Hints are plain so the choice is never a puzzle.
 * Draft names for Sayan.
 */
export type HouseId = "old-lore" | "machines" | "living" | "earth-sky" | "making" | "table-town" | "own";

export interface Star {
  id: string;
  name: string;
  hint: string;
  seeds: string[];
  house: HouseId;
}

export const HOUSES: { id: HouseId; name: string; hint: string }[] = [
  { id: "old-lore", name: "Old Lore", hint: "myth, magic and mystery" },
  { id: "machines", name: "Machines and Voyages", hint: "cars, ships, trains, flight" },
  { id: "living", name: "Living Things", hint: "trees, plants, animals" },
  { id: "earth-sky", name: "Earth and Sky", hint: "mountains, weather, planets" },
  { id: "making", name: "Arts and Crafts", hint: "music, painting, building" },
  { id: "table-town", name: "Table and Town", hint: "food, games, cities" },
  { id: "own", name: "Stars of Your Own", hint: "the ones you made" },
];

const s = (house: HouseId, id: string, name: string, hint: string, seeds: string[]): Star => ({ id, name, hint, seeds, house });

export const STARS: Star[] = [
  // Old lore (the Archive's first eighteen)
  s("old-lore", "alembic", "The Alembic", "alchemy and the occult", ["Alchemy", "Hermeticism", "Astrology"]),
  s("old-lore", "serpent", "The Serpent", "myths and monsters", ["Dragon", "Kraken", "Basilisk"]),
  s("old-lore", "fallen-tower", "The Fallen Tower", "lost civilisations", ["Atlantis", "Indus Valley Civilisation", "Minoan civilization"]),
  s("old-lore", "astrolabe", "The Astrolabe", "stars and the night sky", ["Astrolabe", "Constellation", "Halley's Comet"]),
  s("old-lore", "bestiary", "The Bestiary", "strange creatures", ["Bestiary", "Cryptozoology", "Unicorn"]),
  s("old-lore", "compass", "The Compass", "old maps and voyages", ["Age of Discovery", "Mappa mundi", "Northwest Passage"]),
  s("old-lore", "glyph", "The Glyph", "ancient writing", ["Egyptian hieroglyphs", "Cuneiform", "Rosetta Stone"]),
  s("old-lore", "wisp", "The Wisp", "ghosts and folklore", ["Ghost", "Will-o'-the-wisp", "Wild Hunt"]),
  s("old-lore", "illumination", "The Illumination", "manuscripts and rare books", ["Illuminated manuscript", "Book of Kells", "Codex Gigas"]),
  s("old-lore", "drowned-bell", "The Drowned Bell", "sea legends and shipwrecks", ["Flying Dutchman", "Mary Celeste", "Shipwreck"]),
  s("old-lore", "labyrinth", "The Labyrinth", "puzzles and mathematics", ["Labyrinth", "Golden ratio", "Cicada 3301"]),
  s("old-lore", "veil", "The Veil", "unexplained events", ["Dyatlov Pass incident", "Tunguska event", "Dancing plague of 1518"]),
  s("old-lore", "garden", "The Garden", "herbs and old botany", ["Herbal", "Mandrake", "Hanging Gardens of Babylon"]),
  s("old-lore", "forge", "The Forge", "ancient engineering", ["Roman engineering", "Damascus steel", "Greek fire"]),
  s("old-lore", "pyre", "The Pyre", "witch trials and heresy", ["Salem witch trials", "Malleus Maleficarum", "Inquisition"]),
  s("old-lore", "healer", "The Healer", "plagues and old medicine", ["Black Death", "Humorism", "Plague doctor costume"]),
  s("old-lore", "eclipse", "The Eclipse", "calendars and time", ["Stonehenge", "Maya calendar", "Solar eclipse"]),
  s("old-lore", "throne", "The Empty Throne", "forgotten kingdoms", ["Kingdom of Aksum", "Khmer Empire", "Great Zimbabwe"]),

  // Machines and voyages
  s("machines", "engine", "The Engine", "cars and motoring", ["Automobile", "Ford Model T", "Formula One"]),
  s("machines", "keel", "The Keel", "ships and sailing", ["Sailing ship", "Clipper", "Ocean liner"]),
  s("machines", "rail", "The Iron Road", "trains and railways", ["Steam locomotive", "Orient Express", "Trans-Siberian Railway"]),
  s("machines", "wing", "The Wing", "flight and aircraft", ["Wright brothers", "Airship", "Concorde"]),
  s("machines", "clockwork", "The Clockwork", "clocks and automata", ["Antikythera mechanism", "Automaton", "Astronomical clock"]),
  s("machines", "rocket", "The Rocket", "spaceflight", ["Apollo 11", "Sputnik 1", "Space Shuttle"]),
  s("machines", "bicycle", "The Two Wheels", "bicycles and motorcycles", ["Bicycle", "Penny-farthing", "Motorcycle"]),

  // Living things
  s("living", "old-oak", "The Old Oak", "trees and forests", ["Tree", "General Sherman (tree)", "Adansonia"]),
  s("living", "bloom", "The Bloom", "flowers", ["Rose", "Orchid", "Tulip mania"]),
  s("living", "greenhouse", "The Greenhouse", "plants and gardening", ["Carnivorous plant", "Bonsai", "Cactus"]),
  s("living", "mycelium", "The Mycelium", "mushrooms and fungi", ["Fungus", "Mycorrhiza", "Amanita muscaria"]),
  s("living", "feather", "The Feather", "birds", ["Common raven", "Owl", "Bird migration"]),
  s("living", "hive", "The Hive", "insects", ["Western honey bee", "Monarch butterfly", "Firefly"]),
  s("living", "deep", "The Deep", "ocean life", ["Giant squid", "Anglerfish", "Coral reef"]),
  s("living", "wolf", "The Wolf", "wild animals", ["Wolf", "Snow leopard", "African elephant"]),
  s("living", "fossil", "The Fossil", "dinosaurs and deep time", ["Dinosaur", "Tyrannosaurus", "Trilobite"]),

  // Earth and sky
  s("earth-sky", "summit", "The Summit", "mountains and volcanoes", ["Mount Everest", "Volcano", "Glacier"]),
  s("earth-sky", "storm", "The Storm", "weather and the sky", ["Thunderstorm", "Tornado", "Aurora"]),
  s("earth-sky", "cave", "The Hollow", "caves", ["Cave", "Lascaux", "Son Đoòng cave"]),
  s("earth-sky", "wandering-star", "The Wandering Star", "planets and moons", ["Saturn", "Mars", "Europa (moon)"]),
  s("earth-sky", "dune", "The Dune", "deserts", ["Sahara", "Atacama Desert", "Oasis"]),
  s("earth-sky", "river", "The River", "rivers and lakes", ["Nile", "Amazon River", "Lake Baikal"]),

  // Arts and crafts
  s("making", "score", "The Score", "music", ["Johann Sebastian Bach", "Pipe organ", "Jazz"]),
  s("making", "brush", "The Brush", "painting", ["Rembrandt", "Fresco", "Impressionism"]),
  s("making", "arch", "The Arch", "architecture", ["Gothic architecture", "Hagia Sophia", "Angkor Wat"]),
  s("making", "loom", "The Loom", "textiles and weaving", ["Bayeux Tapestry", "Weaving", "Silk"]),
  s("making", "lens", "The Lens", "photography", ["Camera obscura", "Daguerreotype", "History of photography"]),
  s("making", "stage", "The Stage", "theatre", ["William Shakespeare", "Noh", "Commedia dell'arte"]),
  s("making", "quill", "The Quill", "poetry and novels", ["Epic poetry", "Gothic fiction", "Haiku"]),

  // Table and town
  s("table-town", "hearth", "The Hearth", "food and cooking", ["Bread", "Spice trade", "Tea"]),
  s("table-town", "board", "The Board", "board games", ["Chess", "Go (game)", "Playing card"]),
  s("table-town", "ball", "The Ball", "sport", ["Association football", "Ancient Olympic Games", "Cricket"]),
  s("table-town", "walled-city", "The Walled City", "cities", ["Venice", "Kyoto", "Petra"]),
  s("table-town", "keep", "The Keep", "castles", ["Castle", "Himeji Castle", "Neuschwanstein Castle"]),
  s("table-town", "coin", "The Coin", "money and trade", ["Coin", "History of money", "Silk Road"]),
];

export const STAR_BY_ID = new Map(STARS.map((x) => [x.id, x]));
export const MIN_STARS = 3;

/** Every star the visitor can see: the catalogue plus the ones they made. */
export function allStars(custom: { id: string; name: string; hint: string; seeds: string[] }[] = []): Star[] {
  return [...STARS, ...custom.map((c) => ({ ...c, house: "own" as const }))];
}

/** Find a star by id, including the visitor's own. */
export function findStar(id: string, custom: { id: string; name: string; hint: string; seeds: string[] }[] = []): Star | undefined {
  return STAR_BY_ID.get(id) ?? (custom.find((c) => c.id === id) ? { ...custom.find((c) => c.id === id)!, house: "own" } : undefined);
}
