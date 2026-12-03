# Source 02: The Archive, Vision and Feeling (UI/UX and mood)

Source: PDF, 10 pages, "Draft 1". Companion to the Build Brief (source 01). The brief says what to build, this says what it should feel like. The PDF was pasted into chat, so no copy is in `docs/sources/` yet.

Authorship: items marked **(proposed)** are suggestions by Claude (the document's author) and need Sayan's decision. Everything else comes directly from Sayan. Mood source: Lord of the Rings (mood only, see the asset rule in section 2).

Each section of the source ends with a "Hackathon cut" note. Those are the scope priorities and are repeated below.

## Decision test

When unclear, ask: does this make the visitor feel like a small light in a very large dark, curious about what lies further in? If yes, build it. If not, cut it. Hackathon goal: a nice, memorable experience in a short time.

## 1. The feeling

"A small light in a very large dark. You are not afraid, but you know you are not the first one here, and the place is far bigger than you. Each step reveals a little more, and the Archive is watching, patiently, to see whether you will keep going."

Emotions in priority order: 1) Curiosity, 2) Awe (scale, old things), 3) Gentle unease (hush and shadow, never shocks or jump scares), 4) Belonging, later (the place becomes yours as you rank up).

The opening is intimate and solitary (one person, one light, one reaching gesture). Grand scale comes later.

**Hackathon cut:** get the first ten seconds exactly right. The visitor should feel the whole feeling before reading a word.

## 2. Inspirations (mood references only)

| Reference | Gives | Shows up in |
|---|---|---|
| Manga panels: open hand toward stars, closing into a fist | Curiosity as a gesture: reaching, grasping | Opening interaction (The Reach) |
| Halftone print of a face with galaxies in its eyes | Knowledge inside a person, wonder and grief, printed grain | Texture and grain everywhere |
| Lone figure at a round desk of books under a painted dome with an opening of light | Scale, solitude, endless material, a way up or out | The Threshold (round room) |
| Figure facing a spiral wall of unreadable script, blurred walkers | Others have been here, writing wraps around you | Spiral of script, walkers, Marginalia |
| Elvish-style script beside English | Writing from another world that becomes readable | The Archive's script and rank-based legibility |
| Parchment map of Middle-earth (inked mountains, forests, compass rose, title banner) | A world you hold, discovered region by region | The Chart |
| Dark underground hall of vast pillars, one staff-light, glints of eyes, giant statue | Venturing into the unknown with a tiny light, dread through scale | Crossing into the Undervaults, Candlelight |
| Phrase about wanderers who are not lost, in script | Wandering is the point | The Archive's motto (original line) |
| Painted scenes: lone figure and vast dragon, person reaching to a glowing bird of light | Awe, hush, soft storm light, small person before something huge | Chamber art direction, Keeper moment |

**Rule: mood, not assets.** Do not use film stills, the Middle-earth map, Tolkien names (Moria, Mordor, etc.), or the Tengwar script. Make our own map, names and script in the same spirit. Check the license of every font and sound file.

**Hackathon cut:** pin the nine images to one moodboard the build is checked against. (The user has the images. They are not in the repo yet. Ask for them or a moodboard folder.)

## 3. Lore (proposed, minimal)

Real lore comes after the hackathon. Starting version:

- **The Archive:** has existed longer than any map of it. Keeps what the world forgets and is still learning. Holds knowledge "the way a mountain holds stone: slowly, in layers, deeper than you first think."
- **The Keepers:** a long line of people, each kept the Archive for a time and left a Last Letter. The last Keeper is gone, the lamp is still lit.
- **Why you are here:** the Archive cannot speak plainly. It speaks in its old script and watches what you are curious about. Keep wandering and it learns you, and you learn it. Whether you become the next Keeper depends on how far you go.
- **The walkers:** blurred figures on the spiral are past visitors and Keepers. Never explained, only glimpsed.
- **Motto (proposed):** "To wander is to begin." and "The light follows those who go on."

**Hackathon cut:** only the Keeper line, the Last Letter and the motto.

## 4. The journey (what each rank feels like)

The visitor should feel a rank change before reading about it. Each rank changes light, writing, sound and reveals.

- **Wanderer:** small circle of lantern light, wide dark. Script unreadable. One Chamber faintly lit. The Archive barely speaks. Feeling: "I should not be here, and I want to know more."
- **Scribe:** light grows. All three Chambers open. Path leaves Embers. A few script words become readable. First ambient sound. Feeling: "I am learning how this place works."
- **Acolyte:** Ribbons and Marginalia. Whispered Doors begin. First Undervault gate opens (its own moment, see key moment 6). More script resolves. Feeling: "the place is noticing me."
- **Warden:** Undervaults fully open. The Chart inks itself as you explore. Sealed Folios and hidden rooms appear. Most script readable. Feeling: "I know my way around, and there is still so much I do not."
- **Keeper:** the Archive speaks directly, in plain words for the first time. Script fully readable. Kindle or seal Folios, leave a Last Letter. "The lamp is passed to you." Feeling: "this place is mine to look after."

**Script legibility (proposed):** fantasy-script labels start as unreadable shapes with a faint plain-language hint. As rank rises, more writing resolves into English and hints fade. Progression becomes learning a language. This also solves the usability worry about fantasy names. Needs Sayan's approval.

**Hackathon cut:** visible differences between ranks matter more than content. Light radius, script legibility and one ambient layer per rank are enough.

## 5. Visual aesthetic

### Light
- Dark by default. Light is precious.
- The visitor's lantern is the main light source. Its radius grows with rank.
- Light flickers like a real flame. Never pulses mechanically.

### Color (proposed starting palette, tune by eye)
- **Night:** near-black with a blue cast.
- **Stone:** cold teal-grey (architecture, shadow).
- **Lantern:** one warm gold, used sparingly, the only warm color in the dark.
- **Parchment:** cream with brown ink (Folios, the Chart, anything handled by a hand).
- **Ink blue:** the Archive's script and Marginalia.
- **Storm grey-blue:** vast scenes.
- Rule: if everything is dark, nothing is. Keep one warm point per screen.

No hex values are given. Choose and record them in the design tokens when building.

### Texture
- Constant fine grain over everything, like halftone print.
- Hatched, hand-inked shading instead of smooth gradients.
- Crinkled parchment for the Chart and Folios.
- Nothing glossy, clean, or like a default web component.

### Typography (proposed)
- **Display and titles:** uncial or inscriptional capitals for the Archive name, rank names, Chamber names. Candidates (Google Fonts, open license): Cinzel Decorative, Uncial Antiqua, Almendra Display.
- **Folio body:** warm old-style serif. Candidates: IM Fell English, EB Garamond.
- **Marginalia:** handwritten or italic face in ink blue, smaller, slightly irregular.
- **The Archive's script:** an invented, consistent alphabet (not random squiggles) so it can be taught through ranks. Ship as a font or SVG glyphs. Hackathon minimum: 26 letters as SVG or font.
- Rules: generous line height, at most two typefaces per screen, titles never all-bold sans-serif, every fantasy label paired with a quiet plain-language hint.

### The Chart (map)
- Hand-drawn parchment map of the Archive's own world.
- Chambers are regions with character (a mountain range, a wood, a sea of ink).
- Undervaults start as blank, unmarked parchment at the edges (unexplored-space convention).
- The map inks itself in as the visitor explores: coasts, mountains, names in the Archive's script.
- Compass rose, title banner, ornamental corners. The visitor's path is a thin line of embers.
- It is both navigation and the progress record. A map you uncover beats a progress bar.
- **Build idea:** one layered SVG, each region's ink revealed by opacity or mask tied to progress.

### Motion
- Slow, eased, weighty. Nothing snaps.
- Transitions are movement through space (descending, drawing back, walking forward), not plain fades or slides.
- Ambient motion everywhere: drifting dust, flickering light, walkers on the spiral.
- Respect `prefers-reduced-motion`.

**Hackathon cut:** typography, grain, lantern light and one beautiful map carry the look. Do those four well.

## 6. Sound

Like a large old space with a few quiet living things. Silence is part of the design.

Ambience by rank:
- Wanderer: near-silence. Faint air, distant low tone, own footsteps in a big space.
- Scribe: wind in stone, slow low drone, occasional distant bell or drip.
- Acolyte: drone gains warmth, solo low string or soft voice-like pad, paper and candle sounds close.
- Warden: deeper, wider texture in the Undervaults, echo, distance, faint distant voices or choir-like pads.
- Keeper: ambience resolves into something warm, almost melodic, a single soft theme. The one moment the score steps forward.

Interface sounds (short, soft, never identical twice, vary pitch and timing): page turn, quill scratch on Marginalia, soft flame when light grows, low stone or wood thud when a gate opens, paper rustle when the Chart inks.

Music style: sparse and modal. Low strings, lone flute, harp, wordless voices, long notes with space. Old and hushed, not epic or cinematic.

Rules:
- Sound starts off or very low. Browsers need a click, so the opening click (The Reach) starts sound.
- A visible, graceful mute control.
- No film music or copyrighted score. Use royalty-free or CC0, check licenses, or compose originals.
- Leave real gaps.

**Hackathon cut:** one ambient bed, one page-turn, one gate sound, one opening sound.

## 7. Design rules

**Always:** show little and reveal more; feel hand-made, aged, annotated; own-language labels with a quiet hint; one warm light in a dark space; move slowly with weight; respond to what the visitor did with hand-written touches; let silence and darkness work.

**Never:** bombard with information, ads, pop-ups or notifications; jump scares, gore, loud horror; glossy, flat, default web-app styling; pressure to stay or return (streaks, badges); mix plain and fantasy names for one thing; explain itself too early or too much; film stills, Tolkien names or copyrighted music; break the fiction in demo mode (the Skeleton Key stays in the Archive's language).

## 8. Key moments (scenes to build, priority order)

1. **The Reach (essential).** Near-black star field, grain, one bright star. A light follows the cursor like a reaching hand. On click the hand closes, the star becomes the lantern, the view draws back. First ten seconds. Also the click that unlocks audio.
2. **The Threshold (essential).** A round room of endless books and papers under a dome with an opening of light. A spiral of unreadable script wraps the walls with blurred walkers. One line of the Archive's voice. The Chambers are doors off this room.
3. **The first Folio (essential).** Opens the first entry. Summary appears slowly, like a page turned in lantern light. Hints under fantasy labels. Must read as beautifully as it looks.
4. **The script resolves (high).** First moment unreadable writing becomes readable. A small quiet miracle.
5. **The Chart inks itself (high).** First open shows only the Threshold drawn. After exploring, a region is inked and the visitor's path crosses it.
6. **Crossing into the Undervaults (medium).** Gate opens, architecture becomes vast, lantern shrinks against the scale, sound drops to almost nothing. Most atmospheric transition.
7. **The Keeper moment (medium).** The Archive addresses the visitor directly. The previous Keeper's Last Letter is revealed and the visitor may leave their own.
8. **The Skeleton Key and Rite of Ascent (for judges).** A door in the Archive's language opens demo mode, with a two-minute guided tour through all five ranks.

**Hackathon cut:** moments 1 to 3 plus the Skeleton Key. Add 4 and 5 if time allows. Implement 6 and 7 simply (a darker room, one line of text) and polish after the hackathon.

## 9. Decisions the source leaves open

- Dark or paper-light inside the round room (the references split).
- Whether to adopt the script-legibility idea.
- Who designs the Archive's script and how many letters are ready by the deadline.
- Final names for the three Chambers.
- Approval of the starting palette, typography candidates and motto.
- Which sounds to source and which to make.
- The real lore (after the hackathon).

## Notes for implementation (agent's observations, not from the source)

- The "Threshold" is both a landing screen (brief) and a round room (this doc). The Reach comes before it.
- The brief says "wait for visuals, build logic first." This document now supplies the visuals direction, but palette, fonts and motto are still unapproved. Use design tokens so they can change.
- Canvas or WebGL (or layered CSS/SVG) will likely be needed for the lantern light radius, grain, and the star field. Decide in the architecture phase.
- Audio needs a user gesture and a persistent mute state.
- Script legibility needs a data model: per rank, which letters or words render as glyphs versus English. This couples to the strings file.
