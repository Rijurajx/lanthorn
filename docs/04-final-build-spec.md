# Source 04: Lanthorn, Final Build Spec (AUTHORITATIVE)

Source: PDF, 21 pages. Handoff document for the build partner, written with Sayan and "finalized from all earlier drafts". **Where this differs from sources 01 to 03, this document wins.** It is intended to be buildable on its own. Sources 01 to 03 remain useful for mood and depth. Pasted into chat, so no file copy in `docs/sources/`.

## 1. What we are building

Lanthorn is a different way to read Wikipedia: a hand-crafted archive kept by lamplight. Knowledge is revealed slowly, the place remembers you, and the more you explore the more it opens, until you may be named its next Keeper.

- Hackathon category: **Costume Contest**. The spookiness is in how the product behaves, not only how it looks.
- Not an AI product. Everything the Archive says is hand-written. Memory lives in the browser.
- Feeling: a small light in a very large dark. Curious, a little uneasy, never frightened.
- Indie principle: few things done with great care. Three signature things: **The Reach**, **the script that becomes readable**, **the Chart**.

**Note on "social media":** this spec has no social features, accounts or backend. The Last Letter is local only. The user's original description ("personalized social media") does not match the spec. See `docs/open-questions.md`.

## 2. Final names

- **Product name:** Lanthorn (an old word for lantern). Tagline: "An archive kept by lamplight." Inside the fiction the place is "the Archive". Check the name is free before registering anything.
- **Motto:** "To wander is to begin."

### Ranks

| # | Rank | Meaning |
|---|---|---|
| 1 | Wanderer | A stranger at the door |
| 2 | Scribe | One who reads and records |
| 3 | Acolyte | One who serves the Archive and is noticed by it |
| 4 | Warden | One trusted with the deep places |
| 5 | Keeper | The one who holds the lamp |

### The three Chambers

| Chamber | Theme | Plain hint | Mood on the Chart |
|---|---|---|---|
| The Veiled Chamber | Occult, alchemy, hidden knowledge | Mysteries and the occult | Mountain range, deep blue-violet tint |
| The Hall of Echoes | Myth, legend, creatures | Myths and legends | Wooded coast, stormy blue-grey tint |
| The Chamber of Dust | Lost and forgotten history | Lost and forgotten history | Dry plains and ruins, sepia tint |

### Glossary (use everywhere: interface, code, copy)

| Plain term | Lanthorn name | Plain hint beneath |
|---|---|---|
| App | The Archive | none |
| Landing screen (opening) | The Reach | none |
| Home | The Threshold | Home |
| All of Wikipedia beyond the Chambers | The Undervaults | Everything else |
| An article | A Folio | Article |
| Short preview of an article | The Opening | Summary |
| Read more | Unfurl | Read on |
| An image | A Plate | Image |
| Reading history trail | The Trail of Embers | History |
| Notes | Marginalia | Notes |
| Bookmark | A Ribbon | Bookmark |
| Bookmark list | The Ribbon Rack | Bookmarks |
| Suggested next articles | Whispered Doors | Read next |
| Locked article | A Sealed Folio | Locked |
| Search | Scrying | Search |
| Random article | The Wander | Random |
| Map | The Chart | Map |
| Time spent engaged | Candlelight | internal only |
| Progression | The Ascent | internal only |
| Mute | Hush | Sound |
| Plain-text mode | Clear Sight | Plain text |
| Reset memory | Begin Again | Reset |
| Credits | The Colophon | Credits |
| Keeper's curation | Tending (Kindle or Seal a Folio) | Highlight or hide |
| Keeper's letter | The Last Letter | Write a letter |
| Judge door | The Skeleton Key | none (hidden) |
| Rank switcher (demo) | The Stair | Choose rank |
| Guided tour (demo) | The Rite of Ascent | Tour |
| Link-depth from a Chamber | Depth | Depth |

All strings go in the strings file. The copy deck is in section 12.

## 3. The experience, screen by screen

### 3.1 Navigation principles
- The visitor can always return to the Threshold in one move (a small lantern mark in a corner).
- Chrome is minimal and drawn in the Archive's style, never default browser or component styling.
- Moving between places feels like movement through space (drawing back, descending, stepping forward), not flat page swaps.
- Nothing is a long list. Three doors, ten tags, one page at a time.

### 3.2 The Reach (opening)
- **Initial state:** near-black with grain. About 200 tiny stars and one brighter star off-center, twinkling very slowly. No logo, no text, no sound.
- **Cursor:** becomes a small warm glow trailing the pointer with easing, like a reaching hand. Near the bright star, the star brightens.
- **Action:** click or tap anywhere (or Enter or Space). The glow contracts to a point, the hand closes, the star travels to the glow and becomes the lantern. The view draws back (slow zoom out with soft blur) and dissolves into the Threshold. Sound starts on this click.
- **Idle 8 seconds:** the star pulses gently and a faint hint appears: "Reach" in script, with the plain hint beneath.
- **Touch:** touch and drag moves the glow, lifting the finger closes the hand.
- **Returning visitors:** the Reach plays in about 2 seconds, then the Threshold greets them with their rank's line. Escape skips it.
- **Reduced motion:** a simple fade.
- **Sound:** one soft low tone on the close of the hand. Nothing before.

### 3.3 The Threshold (home)
A round room, one layered 2D illustration with gentle parallax.
- **Space:** dome with an opening of light. A spiral of script wraps the walls, turning very slowly (about two minutes per revolution). Faint blurred walkers drift along it, never explained.
- **Table:** large round table piled with papers and books in parchment tones. Things you touch live here:
  - open book = Scrying (search)
  - rolled parchment = the Chart
  - ribbon rack at the edge = the Ribbon Rack (appears at Acolyte)
  - small iron key among the papers = the Skeleton Key (judge mode, glints softly about every 20 seconds)
- **Doors:** three arched doors or lit alcoves, one per Chamber. Locked ones are dim until the right rank. At Wanderer only the first is lit.
- **Voice:** one line from the Archive near the table, fading after a few seconds.
- **Corners:** a lantern mark (home), small hand-drawn, quiet, low-contrast icons for Hush, Clear Sight, Begin Again and the Colophon.
- **Lantern:** follows the cursor. Everything outside its radius is dim.

### 3.4 A Chamber
- A dark wall hung with **ten parchment tags**, each a Folio title, loosely arranged and slightly rotated.
- The lantern reveals tags near the cursor. The rest are dim, so the visitor explores by moving, not reading a list.
- Hover or focus shows a one-line teaser. Click opens the Folio.
- Read Folios carry a tiny ember mark.
- Each Chamber has its tint (section 2) and a top banner: name in the display face with the plain hint beneath. Banner image built from public domain engravings or illustration.

### 3.5 A Folio
A parchment page lit by the lantern on a dark surface.
- **Header:** title in the display face, Wikipedia's one-line description beneath in small caps, a Ribbon toggle in the corner (from Acolyte).
- **The Opening:** illuminated drop cap in rubric red, then the summary text.
- **Plate:** one image treated as an engraved plate with caption.
- **Unfurl:** a quiet control unrolls the rest of the introduction. Never a wall of text.
- **Margin:** Marginalia beside the text on large screens, below on small.
- **Whispered Doors:** at the foot, at most three small inked pointers.
- **Attribution:** small-caps line crediting Wikipedia, stating CC BY-SA and linking the original page. Required.
- **States:** loading shows a page unrolling in the Archive's voice. Error uses the error line. Missing page: "The Archive holds no folio by that name."
- **Tracking:** active time is counted while open. The page counts as read after **20 active seconds**.

### 3.6 Scrying and The Wander
- **Scrying:** the open book on the table. The visitor types and results appear as parchment tags.
- **Wanderer and Scribe:** results inside the Chambers open normally. Results beyond them appear as **Sealed Folios** with a seal mark and the line "This Folio lies in the Undervaults. Wander further to open the way."
- **Warden and Keeper:** Scrying reaches all of Wikipedia.
- **The Wander:** a quiet control that opens a random Folio. At Scribe and below it chooses from the Chambers. From Warden it chooses from anywhere.
- **Gap:** Acolyte behavior for Scrying and The Wander is not stated. See open questions.

### 3.7 The Undervaults
Reached by Whispered Doors and links out of Chamber Folios.
- **Acolyte:** first threshold opens. The visitor may follow links up to **two steps** beyond a Chamber Folio. Crossing the gate is its own scene (section 4).
- **Warden:** fully open via links, Scrying and The Wander.
- **Look:** same Folio template, darker surroundings with a stone texture, a narrower lantern, and a small mark showing it is an Undervault Folio.
- **Depth (priority 2):** each step away from a Chamber Folio increases Depth. The lantern shrinks about 4 percent per step, to a minimum. Returning toward the Chambers restores light.

### 3.8 The Chart
Hand-drawn parchment map.
- Contents: three Chambers as regions, Undervaults as blank edges labeled "the ink ends here", compass rose, title banner, ornamental corners, region names in script.
- Region states: **unseen** (blank), **glimpsed** (faint pencil outline once the door is found), **visited** (inked), **known** (fully inked with light color after reading deeply).
- Path: the visitor's route is a thin ember line.
- Behavior: opening plays a short unrolling then inks what has changed since last visit. Click a region to go to that Chamber. The visitor's rank is written on the Chart in script.
- Build: one layered SVG, pencil layer and ink layer per region, opacity or mask from progress, ink-bleed edge. No map library. Mobile supports pinch zoom.

### 3.9 Marginalia and Ribbons (from Acolyte)
- **Marginalia:** selecting a paragraph offers "write in the margin." Note up to **280 characters**, saved locally, shown beside the paragraph in ink blue italic. One note per paragraph. Editable and deletable.
- **Ribbons:** the Ribbon toggle adds the Folio to the Ribbon Rack, a simple list.

### 3.10 Keeper features
- **Tending:** on any Folio the Keeper can **Kindle** (small flame on its tag, priority in Whispered Doors) or **Seal** (disappears from Whispered Doors, shows a seal).
- **The Last Letter:** up to **500 characters**, kept in this browser, displayed on the table with the previous Keeper's letter. **Local only. Never claim it reaches other visitors.**
- The first Keeper's letter is pre-written (section 12).

### 3.11 Settings (corner icons)
- **Hush:** toggles sound, remembered.
- **Clear Sight:** all labels in plain text and a brighter lantern. Remembered.
- **Begin Again:** resets all progress after a confirmation in the Archive's voice.
- **The Colophon:** credits for sources, fonts, sounds and images, with licenses. States that memory stays in the browser.
- Reduced motion follows the system setting automatically.

### 3.12 Judge mode
- **The Skeleton Key:** the key on the table in the Threshold. Click opens judge mode. The Devpost description must say where it is ("a small key lies on the round table in the first room").
- **The Stair:** a panel with five steps, one per rank. Choosing one switches rank instantly, with the full rank-up transition.
- **The Rite of Ascent:** about two minutes through all five ranks:
  1. Wanderer (about 15 s): the Reach, the Threshold, one Folio
  2. Scribe (about 20 s): script begins to resolve, the Trail of Embers
  3. Acolyte (about 25 s): a Marginalia note, a Ribbon, the first gate to the Undervaults
  4. Warden (about 30 s): a descent into the Undervaults, the Chart inks itself
  5. Keeper (about 30 s): the Archive speaks plainly, the Last Letter
- **Rules:** judge mode uses its own temporary state so it never overwrites real progress. A clear way out returns to the real state. Real progression keeps working in the normal build.

### 3.13 Mobile
- Single column everywhere. The lantern follows the finger.
- Chamber tags scroll vertically. The Chart pinch-zooms. Marginalia sits below text.
- Sound begins on the first tap (the Reach).
- Touch targets at least 44 px, including the hand-drawn icons.

## 4. Progression (the Ascent)

All numbers are starting values, tuned in testing, kept in **a single config file**.

| Action | Points |
|---|---|
| A new Folio read (after 20 active seconds) | +1 |
| Unfurling a Folio fully | +1 |
| Entering a Chamber for the first time | +3 |
| Following a Whispered Door | +1 |
| Reading an Undervault Folio | +2 |
| Writing a Marginalia note | +2 |
| Returning on a new day (at most once per day) | +4 |
| Candlelight: each full minute of active reading | +1 (max 5 per Folio) |

| Rank | Points | Also required |
|---|---|---|
| Wanderer | 0 | none |
| Scribe | 8 | none |
| Acolyte | 25 | none |
| Warden | 60 | at least 1 return day |
| Keeper | 120 | at least 3 distinct days |

A keen first-time visitor should reach Acolyte in a single ten-minute session. Warden and Keeper reward return visits. Judges use judge mode.

**Active time only.** Candlelight counts only while engaged (scrolling, clicking, moving the cursor, selecting text) and the tab is visible. It pauses after **20 seconds of inactivity**.

### What each rank changes

| Rank | Lantern reach (share of screen) | Script readable | Hints | Sound | Newly opened |
|---|---|---|---|---|---|
| Wanderer | 18% | 0% | Always shown | Near-silence | One Chamber, summaries only |
| Scribe | 26% | 25% | On unresolved strings | Soft drone | All Chambers, full Folios, Trail of Embers |
| Acolyte | 36% | 50% | On unresolved strings | Warmer drone | Marginalia, Ribbons, first Undervault gate, Whispered Doors |
| Warden | 48% | 80% | Rarely needed | Deeper, with echo | Full Undervaults, Scrying everywhere, the Chart inks itself |
| Keeper | 60% plus warm ambient glow | 100% | None | Single soft theme | Tending, the Last Letter |

### The rank-up moment (never a plain banner)
1. Sound dips for about a second.
2. The lantern widens slowly over about two seconds.
3. Newly unlocked strings resolve from script to plain letters with the ink-settling effect.
4. One Archive line appears for about six seconds.
5. If a new feature opened, a small hand-drawn mark hints where.

The **first Undervault crossing** is its own scene: gate opens, view drops into a vaster, darker space, lantern shrinks against the scale, sound falls almost to silence. Line: "Beyond this point, the ink runs thin."

## 5. Whispered Doors (algorithm)

Goal: help someone wander well, never keep them on the site.
1. Fetch outgoing links of the current Folio (main namespace only, up to about 50 titles).
2. Remove already-read Folios, disambiguation pages, lists and meta pages.
3. Score each candidate: **+3** never seen, **+2** shares a link or category with a Folio the visitor lingered on (more than **40 active seconds**), **+1** in a Chamber's curated list.
4. Offer **three** doors: top two by score plus one surprise from a different Chamber's curated list.
5. Never repeat a door already walked through.
6. If no candidates remain, offer The Wander.
7. Never optimize for time on site. If the best path ends, let it end.

## 6. Memory (browser only)

- Folios read: title, first seen, active seconds, unfurled or not, depth.
- Chambers visited and region states for the Chart.
- Candlelight total, points, rank, days visited.
- Ribbons. Marginalia notes with Folio and paragraph.
- Kindled and sealed Folios. The Keeper's Last Letter.
- Settings: sound on or off, Clear Sight, last-seen rank (to detect rank-up).

No accounts, no analytics, no personal data sent anywhere. The Colophon says so.

## 7. Curated content (ten per Chamber, verify each resolves through the API, swap any that do not)

- **The Veiled Chamber:** Alchemy, Philosopher's stone, Hermeticism, Emerald Tablet, Tarot, Grimoire, John Dee, Voynich manuscript, Rosicrucianism, Paracelsus
- **The Hall of Echoes:** Yggdrasil, Ragnarök, Epic of Gilgamesh, Orpheus, Baba Yaga, Kitsune, Selkie, Banshee, Mahabharata, Nāga
- **The Chamber of Dust:** Library of Alexandria, Nalanda, Pompeii, Göbekli Tepe, Mohenjo-daro, Antikythera mechanism, Roanoke Colony, Bronze Age collapse, Rongorongo, Linear A

Voynich manuscript, Rongorongo and Linear A are undeciphered writing, echoing the script theme. Each Folio needs a hand-written one-line teaser (30 in all).

## 8. Data sources and rules

- **Folio opening:** `/api/rest_v1/page/summary/{title}` (extract, short description, thumbnail).
- **Unfurl:** Action API `/w/api.php` with `prop=extracts`, `exintro`, `explaintext`. Further sections optional.
- **Whispered Doors:** Action API `prop=links`, main namespace only.
- **Scrying:** Action API search or opensearch.
- **The Wander:** Action API random pages (restricted to the curated lists below Warden).
- **Plates:** thumbnails from the summary endpoint, plus Commons or museum collections where a better image is wanted. Keep each image's license and credit for the Colophon.
- **Rules:** descriptive User-Agent (or `Api-User-Agent` from browser JS). Requests in series. Cache in memory and in the browser. Prefetch the curated lists' summaries. Attribution on every Folio. Wikipedia text is CC BY-SA, images have their own licenses.
- **Resilience:** on API failure show the error line and offer a retry. Curated lists must keep working from cached or bundled summaries so the demo never hinges on one request.

## 9. Visual system

**Dusk room:** walls, dome, air and screen edges are dark. Everything read or touched (table, Folios, Chart, Marginalia) is parchment, warmly lit by the lantern. Light falls off toward the edges.

### Tokens

| Token | Value | Use |
|---|---|---|
| Night | `#0C1118` | Background, deepest shadow |
| Deep stone | `#1B2A30` | Architecture, panels in the dark |
| Stone teal | `#3C5A5E` | Distant forms, cold highlights |
| Lantern gold | `#E6B566` | The lantern, the one warm accent |
| Ember | `#C9772E` | Trail of Embers, small flames |
| Parchment | `#E8DDC4` | Folios, the Chart, the table |
| Parchment shadow | `#CDBF9E` | Paper edges, folds, depth |
| Ink brown | `#2E2418` | Body text on parchment |
| Ink blue | `#31408C` | Marginalia and script on parchment |
| Glow blue | `#9DB2E0` | Script on dark backgrounds |
| Rubric red | `#8E2F23` | Drop caps and headings in Folios, sparingly |

Verify contrast of every text pairing (4.5:1 for body). Warm gold is the only warm color in the dark. Lantern flickers with slow irregular rhythm, never a regular pulse.

### Texture and plates
- Static grain tile over the whole screen at about 4 to 6 percent opacity. A tiled image, not a live effect.
- Parchment fibers and creases from one or two seamless textures. **Undervaults use a stone texture.**
- Hatched, hand-inked shading, not smooth gradient.
- **Every image becomes a Plate** through one reusable treatment: desaturate and warm-tint toward ink brown and parchment, add grain, set on parchment with a thin ink border, small italic caption ("Plate 3"), slight consistent rotation. CSS filters and blend modes or an SVG filter.

### Typography
- Display and titles: Uncial Antiqua (or Cinzel Decorative).
- Folio body: IM Fell English (or EB Garamond).
- Marginalia: italic of the body face, ink blue, slightly smaller.
- Script: the invented alphabet (section 10).
- Illuminated drop cap on every Folio, rubric red headings and key terms, small caps for labels and attributions, ornament between sections instead of plain rules.
- Body 18 to 20 px, line height 1.6 to 1.7, measure 60 to 68 characters, at most two families per screen plus the script, titles never bold sans-serif, text always real and selectable.
- Confirm each font license on its Google Fonts page.

### Motion
- 400 to 900 ms, soft ease-out. Nothing snaps. Transitions move through space.
- Ambient only: drifting dust, flickering light, walkers on the spiral.
- One signature effect: ink settling into place.
- Reduced motion swaps movement for fades or instant changes. No flashing or sudden brightness changes, ever.

## 10. The script

Invented alphabet, real and consistent so it can be learned. Broad-pen feel (thick and thin strokes, tall ascenders, flowing curves, consistent baseline, x-height and weight). 26 letters, plus numerals and a few punctuation marks if time allows. Mood from elvish-style script but do not copy any existing fictional alphabet.

**Build:** a font that maps to Latin letters, so typing "Folio" displays script glyphs. Every label stays real text with two renderings (script and plain). Fallback: one SVG per letter.

**Placeholder until the real script is drawn:** map letters to the **Runic Unicode block** and render with **Noto Sans Runic** (open license). The real script can replace it later with no code changes.

**Resolving:** each string has a stable threshold so words resolve in the same order for everyone. Share readable by rank is 0, 25, 50, 80, 100 percent. Resolution order:
- **Scribe tier:** Folio, Unfurl, The Threshold, Scrying, The Chart, Hush
- **Acolyte tier:** the three Chamber names, Marginalia, Ribbons, The Wander, Whispered Doors
- **Warden tier:** The Undervaults, Sealed Folio, Clear Sight, Begin Again, The Colophon, Depth
- **Keeper tier:** everything else, including Tending, Kindle, Seal, The Last Letter

**Effect:** ink-settling (soft blur sharpens as script letters swap to plain over about a second), only when the visitor is looking at it or at the rank-up moment. Its hint fades as it resolves.

**Where script appears:** interface labels, the spiral on the Threshold walls, the Chart's region names. **Folio text is always plain English. The Archive's spoken lines are always plain text.**

**Accessibility:** plain text always present for screen readers. Script rendering is decorative.

## 11. Sound

Quiet background first. If the visitor forgets it is there, it is working.

- Start only after the first click (The Reach). Load audio after first interaction so the opening stays light.
- Ambient bed: one soft loop at about 15 to 20 percent volume, crossfading 3 to 5 seconds between rank versions. Lowers gently while reading and returns on movement.
- Foley only where it fits. No sounds on hover. At most one interface sound per second. Vary pitch and timing.
- Hush: visible mute control, remembered between visits.
- By rank: Wanderer near-silence with faint air. Scribe wind in stone and slow low drone. Acolyte warmer drone with one soft low string or wordless pad. Warden deeper, with echo. Keeper a single soft theme (the one time music steps forward).
- Sources: record your own (paper, pen, wooden door, match, stone tap, phone is enough). One or two drones from a free synth or royalty-free libraries. Keep a license list for the Colophon. No film or copyrighted score.

| Moment | Sound |
|---|---|
| The hand closes (The Reach) | One soft low tone |
| A Folio opens | Paper turning |
| Unfurl | Parchment unrolling |
| Marginalia saved | A short quill scratch |
| Ribbon added | A small cloth rustle |
| Chamber door | Soft wood or stone |
| Undervault gate | A low stone sound, then near-silence |
| The Chart opens | Parchment unrolling |
| Rank-up | A flame swell and a single soft bell |
| The Skeleton Key | A small key sound |

## 12. Copy deck

Voice: brief, plain, a little old-fashioned, like a patient keeper. Short sentences, second person, no exclamation marks, emoji, modern slang, or jokes at the visitor's expense. Errors and loading are in voice and never blame the visitor. Sayan should rewrite any of these in his own voice.

The Archive speaks rarely at low ranks. Wanderer hears only the arrival line and one rank-up line. It becomes more talkative as it knows the visitor.

| When | Line |
|---|---|
| Arrival at the Threshold (first time) | "The lamp is lit. Come in." |
| Returning as a Wanderer | "You have been here before. The dust remembers." |
| Returning at Scribe or above | "Back again. The pages kept your place." |
| Rank-up to Scribe | "You read as one who means to stay." |
| Rank-up to Acolyte | "There are doors here you have not tried." |
| Rank-up to Warden | "Few come this deep. Take care with the dark, and with the light." |
| Rank-up to Keeper | "The lamp is yours now. Keep it." |
| Entering the Undervaults | "Beyond this point, the ink runs thin." |
| Opening the Chart | "This is what you have walked." |

System lines:
- Loading a Folio: "The page is being unrolled."
- Error: "This page will not open. Try once more, or turn back."
- Folio not found: "The Archive holds no folio by that name."
- No connection: "The way is dark. Check your connection and try again."
- Scrying placeholder: "Ask, and the Archive will look."
- Scrying, nothing found: "Nothing answers to that name."
- Sealed Folio: "This Folio lies in the Undervaults. Wander further to open the way."
- Marginalia prompt: "Write in the margin."
- Begin Again confirmation: "Begin again? The Archive will forget the path you have walked." Buttons: "Forget" and "Stay".
- Memory notice (Colophon): "This Archive keeps its memory only in your browser."
- Colophon intro: "This Archive was made by hand, with the help of many others. Their names are here."

The previous Keeper's letter (shown at the Keeper moment):

> To whoever comes after me,
>
> The lamp is lit. It has never gone out in my time, and I do not think it will in yours.
>
> I do not know what you are looking for. I did not either when I came. Read slowly. Leave something in the margins. When you are ready, write a letter, and trust the dark to carry it.
>
> Keep the light. Let others wander.
>
> The Keeper before you

Every Folio tag needs a hand-written one-line teaser (30 in all). None exist yet.

## 13. Design rules

Priority when rules conflict: usability, then mood, then ornament.

**Always:** show little and reveal more; keep one warm light in a dark space; paper is knowledge and dark is mystery; own language with a quiet plain hint; every image a Plate; move slowly with weight; react to what the visitor did with small hand-written touches; let silence and darkness work; real selectable text; credit sources beautifully.

**Never:** ads, pop-ups, notifications; jump scares, gore, loud tricks; default web app look (glossy buttons, flat cards, generic icons); streaks, badges, pressure; mixed plain and fantasy names; explain too early or too much; sound on every hover or click; film stills, Tolkien names, Tengwar, copyrighted music; breaking the fiction in judge mode; placeholder text, lorem ipsum or broken images.

### Five tests before anything ships
1. **Ten-second:** does the opening produce the feeling without a word of explanation?
2. **Squint:** one warm light in the dark and one clear place to look?
3. **Silence:** sound off still beautiful, sound on still quiet?
4. **Stranger:** can a new person find Scrying and open a Folio unaided?
5. **Default:** could this screen belong to an ordinary website? If so, add something handmade.

## 14. Accessibility and performance

- Contrast at least 4.5:1 for body text. Visible focus states drawn in the Archive's style.
- Full keyboard navigation, including the Reach (Enter or Space) and judge mode.
- Plain text always present for screen readers. Script is decorative. Clear Sight shows plain text everywhere.
- Reduced-motion support, no flashing, visible mute, 44 px touch targets.
- Performance: under about **3 MB before first interaction**. Load sound and heavy art after first interaction. Modern image formats. **Cap the starfield at 30 fps.** Cache API responses. Test on a mid-range phone.

## 15. Build plan and priorities

**Priority 0 (must ship):** The Reach, the Threshold, three Chambers with ten Folios each, the Folio template (Opening, Plate, Unfurl, attribution), browser memory and ranks, lantern and rank effects, script (or runic placeholder) with legibility levels, grain and palette and type system, the Skeleton Key with the Stair, and a mute control.

**Priority 1 (should ship):** the Chart (three regions, three states), Whispered Doors, Scrying with Sealed Folios, the Undervault gate and look, Marginalia and Ribbons, the Rite of Ascent, ambient sound by rank, Clear Sight, Begin Again, the Colophon.

**Priority 2 (if time allows):** Depth, Tending and the Last Letter, The Wander, the known region state, finer sound design.

If short on time, cut from the end of priority 2 upward and protect priority 0.

### Suggested five-day plan (assumes deadline December 4, must be confirmed)
1. **Day 1, foundation:** project setup, tokens, fonts, grain, strings file, API layer with caching, memory and rank logic.
2. **Day 2, first impression:** The Reach, the Threshold, the Folio template.
3. **Day 3, depth:** Chambers, progression and rank effects, the script, the lantern.
4. **Day 4, world:** the Chart, the Undervaults, sound, Marginalia and Ribbons.
5. **Day 5, finish:** judge mode, copy pass, the five tests, submission video, Devpost page.

### Who does what (suggested)
- **Sayan:** art direction, script glyphs, copy and teasers, sound sourcing, Chamber artwork, final say on mood.
- **Build partner (this repo's agent and the user):** engineering, API layer, state, performance, accessibility, wiring art and sound.

## 16. Submission checklist

Confirm on the Devpost page: exact deadline and time zone, eligibility (newly built for the hackathon), Costume Contest judging criteria, requirements on using Kiro, demo video, repository and written description.

Before submitting:
- Devpost description says where the Skeleton Key is.
- The Colophon lists all sources, fonts, sounds and images with licenses.
- Works on desktop and phone, from a cold load, sound off and on, no console errors.
- Demo video shows the full journey to Keeper in about two minutes.

## 17. Open items and the art note

**Art production is the biggest task.** Three hero pieces carry the look: the Threshold scene, the Chart, the three Chamber banners. Decide who makes them and by when. Paths: hand-drawn by Sayan, built from public domain engravings and textures (Wellcome Collection, Biodiversity Heritage Library, Internet Archive) composited under one consistent treatment, or a mix. Keep one treatment and a credit list.

Still open: Sayan approves the name Lanthorn or supplies another. Who draws the script glyphs and by which day (runic placeholder covers the gap). Approve palette and typefaces. The 30 Folio teasers. Which sounds are recorded and which sourced.

After the hackathon: full lore and story, shared Keeper letters (needs a backend), a deeper script, richer Chambers, the longer journey.

## Agent notes (not from the source)

- The spec says build from it alone. No tech stack is specified. A stack proposal is needed before coding and needs the user's approval.
- The document totals 21 pages. With sources 01 to 03 that is 52 pages, not 54. Two pages may be missing, or the user's count is off.
- Core data model: Folio record, rank state, points, days visited, Chart region states, settings, plus judge-mode temporary state kept separate from real state.
- Core modules implied: strings file (with script-tier threshold per string), config file (points, thresholds, lantern percent, timings), tokens file, API layer with cache and bundled curated summaries, memory store, rank engine, active-time tracker, Whispered Doors scorer, Plate component, ScriptText component (script and plain rendering, resolve effect), audio manager.
- Bundling the 30 curated summaries offline is explicit in "Resilience". Plan a build-time script to fetch and commit them with attribution data.
