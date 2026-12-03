# Source 01: The Archive, Kiroween Build Brief

Source file: `docs/sources/01-archive-kiroween-build-brief.pdf` (8 pages).
Category: Kiroween Costume Contest. Author: Sayan (design and vision), written for his build partner.
Status: starting point. Items marked "open" are undecided. The project is now named **Lanthorn** (see `docs/00-index.md` for how this relates to the brief's working title "The Archive").

## 1. Vision

A different kind of Wikipedia. Wikipedia holds enormous knowledge but feels soulless to read. The product is a crafted place where people fall down rabbit holes without being bombarded. You enter a world of knowledge that has existed for a very long time. It slowly comes to know you, and if you wander far enough you may become its next Keeper.

Whimsical, not an AI product. Everything is hand-authored. It feels alive through design and simple memory, not a model.

## 2. Foundation keywords

craft, taste, delight, whimsy, calm, restraint, rabbit hole, ancient, watchful, Keeper, fantasy-book tone, spooky but not loud.

When a design or build decision is unclear, check it against these words.

## 3. Principles

1. Never overwhelming. Show little, reveal more with depth. A single Folio is never a wall.
2. Spooky through behavior, not decoration. The theme must change how the product acts. A dark skin on a normal encyclopedia misses the Costume Contest point.
3. Whimsical, not AI. No chatbot, no generated text. Every greeting, note and reaction is written by hand.
4. Exploration, not engagement. No infinite feeds, hooks or streak pressure. Suggestions help people wander, never trap them.
5. Craft first. Typography, motion, sound and spacing carry the mood. Polish few things fully.
6. One world. Every feature, label and journey step uses the glossary language. No plain "article" or "bookmark" leaking through.

## 4. Structure of the world

- **The Threshold:** entrance. You arrive as a stranger.
- **The Chambers:** a handful of hand-built rooms, each with its own name and mood. Planned themes: occult, myth, forgotten history. Curated Folios. Most design attention goes here.
- **The Undervaults:** the rest of Wikipedia, reachable only by going deeper. Gives depth and the sense it never ends.

## 5. Glossary

| Plain term | Archive name |
|---|---|
| The app | The Archive (working title; project name is Lanthorn) |
| Landing screen | The Threshold |
| Themed sections | The Chambers |
| Deeper Wikipedia content | The Undervaults |
| Article | Folio |
| Reading history trail | Trail of Embers |
| Notes | Marginalia |
| Bookmark | Ribbon |
| Map of your path | The Chart |
| Suggested next reads | Whispered Doors |
| Hidden entries | Sealed Folios |
| Time actively reading | Candlelight |
| Overall progression | The Ascent |
| Search | Scrying |
| Random article | The Wander |
| Judge demo door | The Skeleton Key |
| Rank switcher (demo) | The Stair |
| Guided tour (demo) | The Rite of Ascent |
| Keeper's curation powers | Tending (kindle or seal a Folio) |
| Message for next visitor | The Last Letter |

### Plain-language hints

Each fantasy name carries a faint hint beneath it (for example "Scrying" with "search" under it). The hint is part of the design: small, low contrast, same type family, never pulling attention from the fantasy name. Hints may fade out for returning visitors at higher ranks, as a sign the Archive trusts them.

### Naming cautions

1. Names must explain themselves on first sight. Test with someone who has never seen the UI.
2. Stay consistent. Never mix "article"/"Folio" or "search"/"Scrying". Keep one strings file as the single source of truth for all copy.

## 6. Ranks (names provisional, ladder agreed)

1. **Wanderer:** only the Threshold and one Chamber partly lit. Folios show short summaries only. The Archive barely speaks. Undervaults sealed.
2. **Scribe:** all three Chambers open with full Folios. Trail of Embers appears. Ambient sound and richer motion introduced.
3. **Acolyte:** can add Ribbons and write Marginalia. First threshold into the Undervaults opens. Whispered Doors begin.
4. **Warden:** all of Wikipedia reachable behind the Chambers. The Chart shows your path. Sealed Folios and hidden rooms become visible.
5. **Keeper:** the Archive addresses you as Keeper. Tending (kindle or seal Folios, place a Folio in a Chamber, leave a Last Letter). A short closing moment rewards the whole journey.

Design note: a rank change is felt, not announced with a plain banner. Light, sound, language and what is revealed all shift. An engaged first session should reach roughly Acolyte. Upper ranks reward return visits.

## 7. Progression (the Ascent)

Three signals combine into one score per rank:

- **Quantity:** unique Folios read, Chambers visited.
- **Behavior:** lingering on a Folio, following a chain of links (a descent), returning on another day.
- **Candlelight:** active reading time only. Counts while scrolling, clicking, hovering or selecting text. Pauses when the tab is hidden or idle, so an open tab cannot climb ranks.

Thresholds are undecided. Put them in a single config file. Starting suggestion: Scribe after a handful of Folios and one Chamber visit. Acolyte after about a dozen Folios plus some Candlelight. Warden after a longer descent and a return visit. Keeper after sustained exploration across several days.

Weighting: no single signal wins. Ten Folios in thirty seconds must not outrank three read slowly.

### Whispered Doors (exploration algorithm)

Not a social-feed recommender. Rules:

- At most three doors at a time, never an endless list.
- Drawn from links on the current Folio, favoring topics not yet seen.
- Lean toward topics adjacent to what the visitor lingered on. Sometimes offer one surprise from a different Chamber.
- Never repeat a door already walked through.
- Never optimize for time on site. If the best path ends, let it end.

## 8. Memory

Light, browser-side tracking only. No accounts, no AI. Store: Folios read, Chambers visited, Candlelight, rank, Ribbons, Marginalia, return visits. The Archive reacts with hand-written touches: a different greeting on return, a note in a margin where you lingered, doors that open on rank-up. Write a pool of lines per rank and per situation so repeats do not feel identical. Keep everything local. No personal data leaves the browser.

## 9. Judge demo

Real progression is slow and judges have minutes, so there is a demo path with everything unlocked, kept inside the fiction.

- **The Skeleton Key:** a deliberate in-world door that opens demo mode. Must not look like a cheat button.
- **The Stair:** in demo mode, jump to any of the five ranks.
- **The Rite of Ascent:** guided tour through all five ranks in a couple of minutes.
- The default experience stays polished: Wanderer and Scribe must impress on their own, since some judges will never find the key.
- Submission video: most judges watch it first. Show the full journey to Keeper in about two minutes.
- Real progression must keep working in the normal build. Demo mode is an addition.

## 10. Content and data sources

Wikipedia and Wikimedia:

- Page summary: `/api/rest_v1/page/summary/{title}` (extract, one-line description, thumbnail). Main unit for a Folio preview.
- Page HTML endpoint: full rendered article for going deeper.
- Action API `/w/api.php`: search, random pages, links out of a page, categories, images. Links power rabbit-hole navigation and Whispered Doors.
- Wikidata for structured facts. Wikimedia Commons for images.

Other sources for Chambers: Wikisource, Internet Archive, Wellcome Collection, Biodiversity Heritage Library, Met Museum open API, Open Library.

Rules:

- Send a descriptive User-Agent on every request. From browser JavaScript use `Api-User-Agent` instead, since User-Agent cannot be set.
- Request in series, not parallel. Cache on our side. A demo must not hammer the API.
- Wikipedia text is CC BY-SA and each image has its own license. Show attribution on every Folio and check per-file licenses.
- Pattern: fetch a Wikipedia summary, pair with Commons or museum images, render in our own layout. The content is Wikipedia's, the experience is ours.
- Chambers are hand-built from a fixed set of entry points and Folios so they are rich, fast and reliable. Links then lead outward into the Undervaults.

## 11. Design direction (open, owned by Sayan)

Visual direction will arrive separately (later PDFs). Decided so far:

- Metaphor: an ancient archive kept by a long line of keepers, fantasy-book tone.
- Same craft standard as Sayan's other projects: warm, considered typography and spacing, deliberate motion, restrained sound.
- References being gathered: occult books and grimoires, bestiaries, cabinets of curiosities, archival game interfaces, public domain plates and diagrams.
- Until visuals arrive, build structure and logic first (navigation, memory, ranks, data fetching) so visuals can be applied on top.

## 12. Scope priority (short deadline, build in this order)

**Must have**
- Threshold, three Chambers with curated Folios, Folio reading from live Wikipedia data.
- Browser-side memory, Trail of Embers, rank progression with a config file.
- Rank-based changes to what is shown, with plain-language hints.
- Skeleton Key with The Stair.

**Should have**
- Marginalia and Ribbons, Whispered Doors, Undervaults gate.
- Rite of Ascent guided tour.
- Ambient sound.

**Nice to have**
- The Chart, Sealed Folios, Tending, The Last Letter.

If nice-to-haves are cut, the Keeper rank must still deliver a satisfying closing moment, since judges remember it.

## 13. Before submitting

Confirm on the Devpost page: exact deadline, eligibility (including that the project is newly built for the hackathon), Costume Contest judging criteria, and submission requirements (using Kiro, demo video, repository). Build to those, not to assumptions.

## 14. Open items from the brief

- Real project name (now Lanthorn, to confirm how it maps to the brief)
- Final rank names
- Chamber names
- Progression thresholds and weights
- Visual direction, palette, typography, sound
- Hand-picked Folios per Chamber
- Content of the Keeper's closing moment
