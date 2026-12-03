# Source 03: The Archive, Design Details and Rules

Source: PDF, 13 pages, "Draft 1". Detailed design companion to sources 01 (brief) and 02 (vision). Pasted into chat, so no file copy in `docs/sources/`.

Authorship: items stated as **decisions** come from Sayan. Items marked **(proposed)** are Claude's suggestions and open to change.

## 1. Spirit: a meaningful indie project

- A few things done with great care beat many done adequately.
- Limits are the style: two typefaces, one small palette, one texture, one light source.
- It looks made by a person. Slight irregularity and hand-inked marks are features.
- Finishable: every feature must be something one or two people can fully polish in the time.
- It has a voice. Every line sounds like the Archive, never like software.

Not: cinematic cutscenes, voice acting, orchestral score, 3D, particle-heavy effects, stock assets, default UI components, leftover placeholder text.

**Three signature things (spend most of the craft here):** 1) The Reach, 2) the script that becomes readable, 3) the Chart. Everything else stays simple and consistent.

## 2. Decisions so far (Sayan)

| Topic | Decision |
|---|---|
| Typography | Feels like reading an old manuscript |
| The Chart | Parchment map that inks itself in as you explore |
| Sound | Quiet background only, with click and movement sounds only where they fit |
| Room color | A mix of dark and paper-light (resolves the open question from source 02) |
| Script | Becomes readable as the visitor ranks up (resolves "adopt script legibility" from source 02) |
| Tone | Meaningful indie project, not a big-budget film |
| Main source | Lord of the Rings, mood only |

## 3. Color and light

**Dusk room: dark for space, paper for knowledge.** Walls, dome, air and screen edges are dark. The table, Folios, the Chart and Marginalia are parchment, warmly lit. Soft vignette so paper glows and fades into darkness.

### Palette tokens (proposed, adjust by eye)

| Token | Value | Use |
|---|---|---|
| Night | `#0C1118` | Background, deepest shadow |
| Deep stone | `#1B2A30` | Architecture, panels in the dark |
| Stone teal | `#3C5A5E` | Distant forms, cold highlights |
| Lantern gold | `#E6B566` | The lantern and the single warm accent |
| Ember | `#C9772E` | Trail of Embers, small flames |
| Parchment | `#E8DDC4` | Folios, the Chart, the table |
| Parchment shadow | `#CDBF9E` | Paper edges, folds, depth |
| Ink brown | `#2E2418` | Body text on parchment |
| Ink blue | `#31408C` | Marginalia and script on parchment |
| Glow blue | `#9DB2E0` | Script on dark backgrounds |
| Rubric red | `#8E2F23` | Initial capitals and Folio headings, sparingly |

Verify contrast for every pairing before finalizing (body text at least 4.5:1).

### Light rules
- One main light: the lantern. Follows cursor or finger.
- Flicker with a slow irregular rhythm, never a regular pulse.
- Warm gold is the only warm color in the dark. Use it so rarely it always means something.
- Lantern reach grows with rank (see section 9).

## 4. Texture and images

- Fine grain over the whole screen: a static noise tile at about 4 to 6 percent opacity. A tiled image, not a live effect.
- Parchment fiber and creases from one or two seamless textures reused everywhere.
- Shading is hatched and hand-inked, not smooth gradient.

### Plates (every image looks like an engraved plate)

Wikipedia and Commons images come in every style, so every image goes through one treatment:
- Desaturate and warm-tint (duotone toward ink brown and parchment).
- Add a touch of grain or halftone.
- Place on parchment with a thin ink border and a small italic caption ("Plate 3").
- Slight, consistent rotation or offset so it feels hand-set.

Implementation: CSS filters and blend modes or an SVG filter, in a single reusable component. "This one decision does more to unify the look than any other."

## 5. Typography

Feel of an old manuscript or printed book by lantern, not a website with a fantasy font. All on Google Fonts under open licenses (confirm each license).

- **Display and titles (proposed):** Uncial Antiqua or Cinzel Decorative (Archive name, rank names, Chamber names).
- **Folio body (proposed):** IM Fell English or EB Garamond.
- **Marginalia (proposed):** the italic of the body face, ink blue, slightly smaller. This keeps the project to two families. (Source 02 said "handwritten or italic". This narrows it to italic.)
- **Archive script:** invented alphabet (section 6).

Manuscript details:
- Illuminated initial: a large drop cap in the display face, rubric red, on every Folio. Simple is enough.
- Rubrics: section headings and key terms in rubric red, sparingly.
- Small caps for labels, attributions and plate captions.
- Ornaments (tiny flourish or knot) between sections instead of plain rules.
- Marginalia sit in the margin beside text on large screens and below on small.

Setting rules:
- Body about 18 to 20 px, line height 1.6 to 1.7, measure about 60 to 68 characters.
- At most two typefaces visible per screen, plus the invented script.
- Titles never bold sans-serif.
- Text is real text (selectable, screen-reader readable), never an image of text.

## 6. The invented script

The most distinctive thing in the project. Must be a real, learnable alphabet.

Design principles (proposed): broad-pen feel (thick and thin strokes, tall ascenders, flowing curves). Consistent baseline, x-height and stroke weight. 26 letters, plus numerals and a few punctuation marks if time allows. Mood from elvish-style script, but do not copy any existing fictional alphabet. Distinct letters.

How it is built: a **font mapping to Latin letters**, so typing "Folio" shows script glyphs. Every label is real text with two renderings (script and plain), with no per-word artwork. Fallback if a font is too much: one SVG per letter.

### Legibility by rank (proposed)

| Rank | Archive writing readable | Hints beneath labels |
|---|---|---|
| Wanderer | about 0 percent, all shapes | Always shown, faint |
| Scribe | about 25 percent | Shown on what is still unreadable |
| Acolyte | about 50 percent | Shown on the rest |
| Warden | about 80 percent | Rarely needed |
| Keeper | 100 percent | Gone |

Mechanics (proposed):
- Each interface string has a stable random threshold, so the same words resolve in the same order for everyone.
- Words the visitor uses most (Folio, Chart) resolve first so growth feels earned.
- A word resolves with a slow ink-settling effect (a soft blur sharpening, script letters swapping to plain over about a second), only when the visitor is looking at it or at the moment of rank-up.
- Hints fade as their word resolves.
- Accessibility: the plain text is always in the page for screen readers.

**Hackathon cut:** the glyph set, about 25 to 40 interface strings, five legibility levels. Folio body text stays plain English.

## 7. The Chart in detail

Hand-drawn parchment map of the Archive's own world.

Contents (proposed): three Chambers as regions with distinct character (mountain range, wood, coast of ink). Undervaults as blank margin at the edges, labeled old-map style ("the ink ends here"). Compass rose, title banner, ornamental corners, region names in the Archive's script. Small marks: hatched mountains, tiny trees, wave lines, a few margin creatures.

Region states (same SVG):
1. **Unseen:** blank parchment or not shown.
2. **Glimpsed:** faint pencil outline once the door to it is found.
3. **Visited:** inked in with features and name.
4. **Known:** fully inked and lightly colored after reading deeply.

Pencil state gives the visitor something to want to complete.

Behavior: opening the Chart plays a gentle unrolling, then inks in whatever changed since the last visit. The visitor's path is a thin ember line. Clicking a region enters that Chamber. The Chart uses the script, so it resolves with rank.

Build: one layered SVG. Each region has a pencil layer and an ink layer, with opacity or mask set by progress, with an ink-bleed edge. No map libraries.

**Hackathon cut:** one map, three regions, three states (unseen, glimpsed, visited), ember path, unrolling.

## 8. Sound (quiet, background)

Success is the visitor forgetting it is there.

- Background first: one soft ambient bed, low in the mix, changing slowly with rank.
- Sparse foley: opening a Folio, writing Marginalia, a gate opening, the Chart unrolling. Not every hover or click.
- Never repetitive or loud: at most one interface sound per second. Vary pitch and timing.
- Breathing: the bed lowers while the visitor reads and returns when they move.
- Silence is allowed. The opening is almost silent.
- Visible, graceful mute control. Sound begins only after the first click (The Reach).

Sources (indie approach): record your own foley (paper, pen scratch, wooden door, match, stone tap). A phone is enough. Make or source one or two drones from a free synth or royalty-free libraries. Check each license and keep a credits list. No film or copyrighted score.

By rank: Wanderer near-silence, faint air. Scribe wind in stone, slow low drone. Acolyte drone warms, one soft low string or wordless pad. Warden wider, deeper, echo. Keeper resolves into a single soft theme.

**Hackathon cut:** one ambient loop, three or four foley sounds, a mute control. (Source 02 said four sounds minimum. Both are compatible.)

## 9. What changes at each rank

| Rank | Lantern reach | Script readable | Sound | Visitor sees |
|---|---|---|---|---|
| Wanderer | Small circle, wide dark | about 0% | Near-silence | One Chamber faintly lit. Archive barely speaks |
| Scribe | Wider | about 25% | Soft drone added | All Chambers open. Trail of Embers begins |
| Acolyte | Wider again | about 50% | Warmer drone, one soft instrument | Marginalia and Ribbons. First gate to Undervaults. Whispered Doors |
| Warden | Wide, with depth | about 80% | Deeper, echoing | Undervaults open. The Chart inks itself. Hidden rooms |
| Keeper | Warm ambient glow | 100% | Single soft theme | Archive speaks plainly. Tending and the Last Letter |

Each step is felt before it is read. Never a plain banner.

## 10. The Folio (entry layout and behavior)

A parchment page lit by the lantern on a dark surface.

- **Top:** title in the display face, with a Ribbon at the corner.
- **Opening:** illuminated drop cap, then the first short passage only, about 100 to 150 words.
- **Unfurl:** a quiet "read on" gesture unrolls the rest, so there is never a wall of text.
- **Plate:** one image treated as an engraved plate.
- **Margin:** space for Marginalia.
- **Foot:** up to three Whispered Doors as small inked pointers, never a long list.
- **Attribution:** a small-caps line crediting Wikipedia with license and link. Required, and should be beautiful.
- **Mobile:** single column, margin moves below the text, lantern follows the finger.

## 11. Motion

- Slow, eased, weighty. Typical 400 to 900 ms with soft ease-out. Nothing snaps.
- Transitions are movement through space (drawing back, descending, walking forward), not slides and fades between flat screens.
- Constant small ambient motion: floating dust, flickering light, walkers on the spiral.
- One signature effect: **ink settling into place**.
- Reduced-motion: replace movement with simple fades or instant changes.
- No flashing, strobing or sudden brightness changes.

## 12. The Archive's voice (copy)

Brief, plain, a little old-fashioned, like a patient keeper who has seen a great deal.

Rules: short sentences, second person, no exclamation marks, no emoji, no modern slang, no jokes at the visitor's expense. Whimsy in small dry touches. Errors and loading are in voice and never blame the visitor.

Sample lines (proposed, Sayan to rewrite in his own voice):
- Arrival: "The lamp is lit. Come in."
- Wanderer returning: "You have been here before. The dust remembers."
- Scribe: "You read as one who means to stay."
- Acolyte: "There are doors here you have not tried."
- Warden: "Few come this deep. Take care with the dark, and with the light."
- Keeper: "The lamp is yours now. Keep it."
- Loading: "The page is being unrolled."
- Error: "This page will not open. Try once more, or turn back."
- Motto: "To wander is to begin."

## 13. Design rules

**Priority when rules conflict:** 1) Usability (the visitor can always find their way and read), 2) Mood, 3) Ornament.

**Always:** shows little and reveals more; one warm light in a dark space; paper is knowledge and dark is mystery; own language with a quiet hint where needed; same plate treatment on every image; moves slowly with weight; reacts to what you did with small hand-written touches; lets silence and dark work; real, selectable text; credits sources beautifully.

**Never:** bombards with information, ads, pop-ups, notifications; jump scares, gore, loud tricks; default web app look (glossy buttons, flat cards, generic icons); streaks, badges, pressure; mixed plain and fantasy names; explains too early or too much; sound on every hover or click; film stills, Tolkien names, Tengwar, copyrighted music; breaking the fiction in demo mode; placeholder text, lorem ipsum or broken images.

**Accessibility (not optional):** sufficient contrast; full keyboard navigation with visible focus in the Archive's style; reduced-motion support and a mute control; plain text always available to screen readers; no flashing content.

### Five tests before anything ships
1. **Ten-second test:** do the first ten seconds produce the feeling without a word of explanation?
2. **Squint test:** is there still one warm light in the dark and one clear place to look?
3. **Silence test:** sound off is still beautiful. Sound on is still quiet.
4. **Stranger test:** can someone who has never seen it find search and open a Folio unaided?
5. **Default test:** could this screen belong to an ordinary website? If so, add something handmade.

## 14. Suggested build order (hackathon)

1. Moodboard, palette tokens, grain, the two typefaces.
2. The Reach and the Threshold (first ten seconds).
3. Folio template: illuminated initial, plate treatment, attribution.
4. Script glyph set and legibility levels.
5. Lantern and rank changes.
6. The Chart with three regions.
7. Sound: one bed, a few foley sounds, mute.
8. Skeleton Key, Stair, Rite of Ascent.
9. Copy pass in the Archive's voice.
10. The five tests, then the submission video.

If time runs short, protect steps 1 to 5 (they carry the feeling) and cut from the end.

## 15. Decisions still open (from the source)

- Approval of palette values and typeface candidates.
- Who designs the script and how many letters will be ready.
- The three Chamber names and their map shapes.
- The Archive's final name.
- Which sounds are recorded and which sourced.
- The copy in Sayan's own voice.
- Real lore, after the hackathon.

## Agent notes (not from the source)

- This doc supplies the first concrete design tokens. Encode them as CSS custom properties (`--night`, `--lantern-gold`, and so on) in one tokens file.
- "Folio body stays plain English" while UI strings use the script font means the strings file needs entries with a plain value and a stable per-string resolve threshold (also needs "most-used first" ordering).
- The script as a Latin-mapped font requires a font file. No such file exists yet. Placeholder: use a temporary font stand-in clearly flagged, and ask the user who designs it.
- Folio first passage is 100 to 150 words with an unfurl. Source 01 says Wanderer Folios show short summaries only. Reconcile: Wanderers likely cannot unfurl fully. Confirm.
- Order of build in this doc (design-first) differs slightly from source 01's order (structure and logic first). They are compatible: tokens and The Reach first, then structure.
