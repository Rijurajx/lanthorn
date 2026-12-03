# Lanthorn core context

Lanthorn ("An archive kept by lamplight."): a hand-crafted way to read Wikipedia for Kiroween 2026 (Costume Contest). The place remembers the visitor in the browser and opens up as they explore, until they may become its Keeper. Not an AI product. The user added a social layer on top (optional accounts, Study profile, Cabinets, paged Gallery, follows, candles, notes, evolving personalization). Details and overrides: `docs/05-scope-update-social-layer.md`. Guest-first. No notifications, streaks, badges or infinite scroll.

**Authoritative source: `docs/04-final-build-spec.md`.** It overrides `docs/01` to `03` where they differ. Index: `docs/00-index.md`. Open items: `docs/open-questions.md`. Decisions: `docs/decisions.md`.

Status: knowledge base complete. Building. Stack: Next.js App Router, TypeScript, Tailwind CSS.

## Decision test and principles

Does it make the visitor feel like a small light in a very large dark, curious about what lies further in? If not, cut it.

1. Never overwhelming. Show little, reveal more as they go deeper.
2. Spooky through behavior, not decoration.
3. Hand-written copy only. No chatbot, no generated text.
4. Exploration, not engagement. No feeds, streaks, badges or pressure.
5. Craft first. Few things polished fully. Three signature things: The Reach, the script that becomes readable, the Chart.
6. One world. Use the glossary everywhere. Priority when rules conflict: usability, then mood, then ornament.

## Names (full glossary in the spec section 2)

Reach (landing), Threshold (home), Chambers: The Veiled Chamber (occult), The Hall of Echoes (myth), The Chamber of Dust (forgotten history). Undervaults (rest of Wikipedia), Folio (article), Opening (summary), Unfurl (read more), Plate (image), Trail of Embers (history), Marginalia (notes), Ribbon and Ribbon Rack (bookmarks), Whispered Doors (next reads), Sealed Folio (locked), Scrying (search), The Wander (random), the Chart (map), Candlelight (active time), the Ascent (progression), Hush (mute), Clear Sight (plain-text mode), Begin Again (reset), the Colophon (credits), Tending (Kindle or Seal), the Last Letter, the Skeleton Key, the Stair, the Rite of Ascent, Depth. Every fantasy label has a quiet plain hint beneath, except The Archive and The Reach (none). Never mix plain and fantasy names. All copy lives in one strings file.

Ranks: Wanderer, Scribe, Acolyte, Warden, Keeper.

## Progression (config file only, no magic numbers)

Points: Folio read after 20 active seconds +1, full Unfurl +1, first Chamber entry +3, Whispered Door followed +1, Undervault Folio +2, Marginalia note +2, new day return +4 (once a day), Candlelight +1 per active minute (max 5 per Folio). Thresholds: Scribe 8, Acolyte 25, Warden 60 (and 1 return day), Keeper 120 (and 3 distinct days). Active time pauses after 20 seconds idle or when the tab is hidden. "Lingered" is more than 40 active seconds.

Rank effects: lantern 18, 26, 36, 48, 60 percent of screen (Keeper adds warm glow). Script readable 0, 25, 50, 80, 100 percent. Rank-up is never a banner: sound dips, lantern widens over about 2 s, new strings ink-settle from script to plain, one Archive line for about 6 s, a hand-drawn mark hints at what opened.

Unlocks: Wanderer one Chamber, Opening only. Scribe all Chambers, Unfurl, Embers. Acolyte Marginalia (280 chars), Ribbons, Whispered Doors, first Undervault gate (links up to 2 steps). Warden full Undervaults, Scrying everywhere, the Chart inks. Keeper Tending, Last Letter (500 chars, local only, never claim others receive it).

Whispered Doors: at most 3. Candidates from the Folio's main-namespace links (about 50), minus read, disambiguation, lists and meta. Score +3 unseen, +2 shares link or category with a lingered Folio, +1 curated. Offer top two plus one surprise from another Chamber's curated list. Never repeat a walked door. If none, offer The Wander. Never optimize for time on site.

## Look

- Dusk room: dark for space, parchment for anything read or touched, soft vignette. One warm point per screen.
- Tokens (pending Sayan's approval, use CSS custom properties): Night `#0C1118`, Deep stone `#1B2A30`, Stone teal `#3C5A5E`, Lantern gold `#E6B566`, Ember `#C9772E`, Parchment `#E8DDC4`, Parchment shadow `#CDBF9E`, Ink brown `#2E2418`, Ink blue `#31408C`, Glow blue `#9DB2E0`, Rubric red `#8E2F23`. Check contrast 4.5:1.
- Type: display Uncial Antiqua (or Cinzel Decorative), body IM Fell English (or EB Garamond), Marginalia is the body italic in ink blue. Body 18 to 20 px, line height 1.6 to 1.7, 60 to 68 characters. At most two families plus the script. Rubric red drop cap on every Folio. Confirm font licenses.
- Texture: static grain tile 4 to 6 percent opacity, parchment textures, stone texture in Undervaults, hatched shading.
- Plate: every image passes through one reusable component (duotone, grain, ink border, italic "Plate N", slight rotation). Never render a raw image.
- Script: Latin-mapped font, so every label is real text with a script and a plain rendering. Placeholder is the Runic block with Noto Sans Runic. Resolve tiers: Scribe (Folio, Unfurl, The Threshold, Scrying, The Chart, Hush), Acolyte (Chamber names, Marginalia, Ribbons, The Wander, Whispered Doors), Warden (The Undervaults, Sealed Folio, Clear Sight, Begin Again, The Colophon, Depth), Keeper (everything else). Stable per-string threshold. Ink-settling effect (about 1 s), only when visible or at rank-up. Folio text and Archive spoken lines are always plain English. Plain text always in the DOM.
- Motion: 400 to 900 ms, soft ease-out, movement through space, ink settling as the one signature effect. Reduced-motion swaps movement for fades. No flashing.
- Sound: starts only after the first click, loaded after first interaction. Ambient bed 15 to 20 percent volume, 3 to 5 s crossfades per rank, lowers while reading. No hover sounds, at most one UI sound per second, vary pitch and timing. Hush is visible and remembered. No film or copyrighted audio. Keep a license list.

## Screens

The Reach: near-black, about 200 stars plus one bright off-center star, cursor glow with lag, click closes the hand and the star becomes the lantern, view draws back into the Threshold. Idle 8 s shows a faint hint. Returning visitors get about 2 s and Escape skips. Touch: drag moves, lift closes.
The Threshold: round domed room, slow spiral of script, walkers, table with book (Scrying), rolled parchment (Chart), ribbon rack (from Acolyte), iron key (Skeleton Key, glints about every 20 s), three Chamber doors, corner icons (lantern, Hush, Clear Sight, Begin Again, Colophon).
A Chamber: wall of ten rotated parchment tags revealed by the lantern, one-line teaser on hover or focus, ember mark on read Folios, tinted banner.
A Folio: title, Wikipedia description in small caps, Ribbon toggle (Acolyte), Opening with drop cap, Plate, Unfurl, Marginalia in the margin (below on mobile), at most three Whispered Doors, required CC BY-SA attribution line.
Chart: one layered SVG, region states unseen, glimpsed, visited, known, ember path, unrolling, "the ink ends here" edges. No map library.
Judge mode: Skeleton Key opens it, the Stair switches rank, the Rite of Ascent runs about 2 minutes (15, 20, 25, 30, 30 s). Uses its own temporary state, never overwrites real progress, has an exit. The Devpost description must say where the key is.

## Data and memory

Summary endpoint for the Opening, Action API for Unfurl (`prop=extracts`, `exintro`, `explaintext`), `prop=links` for doors, search for Scrying, random for The Wander. Descriptive `Api-User-Agent`, requests in series, cache in memory and browser, prefetch and bundle the 30 curated summaries so the demo never hinges on one request. Attribution on every Folio. Keep image licenses for the Colophon.
Memory is browser-only: Folios read, Chambers and region states, points, rank, days, Ribbons, Marginalia, Kindled and sealed Folios, Last Letter, settings (Hush, Clear Sight, last-seen rank). No accounts, no analytics, nothing leaves the browser.

## Priorities

P0: Reach, Threshold, 3 Chambers with 10 Folios each, Folio template, memory and ranks, lantern and rank effects, script (or runic placeholder) with legibility levels, tokens and grain and type, Skeleton Key and Stair, mute. P1: Chart, Whispered Doors, Scrying with Sealed Folios, Undervault gate and look, Marginalia and Ribbons, Rite of Ascent, ambient sound, Clear Sight, Begin Again, Colophon. P2: Depth, Tending and Last Letter, The Wander, known region state, finer sound. Cut from the end of P2 first. Keeper must still have a satisfying closing moment.

## Never

Ads, pop-ups, notifications, jump scares, default-web-app look, streaks or badges, mixed plain and fantasy names, explaining too early, film stills, Tolkien names, Tengwar, copyrighted music, lorem ipsum or placeholder text, broken images, breaking the fiction in judge mode.

## Accessibility and performance

Contrast 4.5:1, keyboard navigation (Enter or Space on the Reach), in-style focus, reduced-motion, mute, Clear Sight, plain text for screen readers, 44 px touch targets. Under about 3 MB before first interaction, starfield capped at 30 fps, modern image formats, test on a mid-range phone.

## Five tests before a screen is done

Ten-second, squint, silence, stranger, default.
