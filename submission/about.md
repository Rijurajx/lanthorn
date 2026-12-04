## Inspiration

Most of us lose an hour a day to the feed. We scroll past hundreds of posts, remember almost none of them, and close the app more tired than when we opened it. Doom scrolling trains the thumb and starves the mind: every swipe is designed to keep you there, not to leave you knowing more.

Wikipedia is the opposite. It is the largest body of free knowledge ever written, and one link can lead to a whole evening of learning. But it looks like a reference book, so most people only open it to settle an argument.

Lanthorn started from one question: **what if the urge to keep scrolling led you somewhere?** We kept the pull of "just one more" and pointed it at knowledge. You still wander and you still collect things, but every step is a real Wikipedia article. At the end of the night you have a map of where you have been and a cabinet of things you now understand.

Kiroween gave the mood. Lanthorn is an old archive kept by lamplight, where you carry a small lantern through a very large dark and the place slowly opens as you explore.

## What it does

Lanthorn is a way to read Wikipedia as a journey instead of a feed.

**The way in.** You start in **the Reach**, a field of stars. You close your hand on the brightest one and it becomes your lantern. That carries you into **the Threshold**, a round domed room with a table, a map, a ribbon rack and three doors.

**The Chambers.** Behind the doors are three curated Chambers: **The Veiled Chamber** (occult), **The Hall of Echoes** (myth) and **The Chamber of Dust** (forgotten history). Each one is a dark wall of parchment tags that only your lantern reveals. Every tag opens a **Folio**, which is a live Wikipedia article set as an old manuscript page, with a drop cap, an illustrated **Plate** and the CC BY-SA attribution.

**The Undervaults.** Past the Chambers lies the rest of Wikipedia. **Whispered Doors** at the end of each Folio offer at most three next reads: two close to what you lingered on and one surprise from somewhere else. You never get an endless list.

**The Ascent.** The Archive remembers you in your browser, with no sign-in needed. As you read you rise through five ranks: Wanderer, Scribe, Acolyte, Warden and Keeper. Each rank widens your lantern, makes more of the Archive's strange script readable and opens new rooms. A rank-up is never a banner. The sound dips, the light grows and the labels ink themselves from script into English.

**Your own tools for building knowledge.** Each one has its own job, and they feed each other:

- **Ribbons** are quick bookmarks. You mark a Folio to come back to it, and they hang on the Ribbon Rack in the Threshold.
- **Marginalia** are private notes in the margin of a Folio, in blue ink. They are your own thoughts written beside what you read.
- **Cabinets** are curated collections, like boards. You place Folios in them as Plates, keep them private or publish them, and they can be shared by link.
- **Stars** are your interests. In **the Constellation** you light the stars that draw you, or make your own (for example "The Lighthouse": lighthouses and coasts), and choose the Folios it shines on. Lit stars shape your Gallery. Dimmed stars stay saved but go quiet.
- **Lores** are chambers you write yourself. You name a theme, pick at least three Folios (or start from one of your stars and let Wikipedia's "more like this" gather more), choose an ink and a map style. The lore gets its own wall, door and map, just like the Archive's three Chambers.
- **The Chart** is a map, one per lore. Places ink themselves in as you read them, an ember path traces your trail, and the edges say "the ink ends here" where you have not been yet.
- **The Gallery** is a paged wall of Plates picked for you. It draws from your stars and from what you lingered on, and about a fifth of every page is deliberate exploration outside your usual topics. Every card says why it is there. You turn pages by hand, and there is no infinite scroll.
- **The Study** is your profile. It shows your rank, stars, lores, maps, Cabinets, Ribbons, candles and your **Trail of Embers** (reading history).

How they connect: reading builds your interests. Interests light stars. Stars seed lores and shape the Gallery. Lores draw maps. Ribbons and Cabinets keep what you found, and the Study shows all of it in one place.

**The social layer (optional).** You can take the lamp (sign in) to sync across devices, publish Cabinets, **Keep Watch** over other Keepers, **light candles** on Folios you love and **leave notes** for those who come after. Reaching Keeper lets you write a **Last Letter**, which is passed on to another Keeper. When you reach Keeper, you receive a letter left by someone who climbed before you.

**For judges:** the iron **Skeleton Key** lies on the table in the Threshold and glints about every 20 seconds. It opens **the Stair**, which lets you jump to any rank, or run the **Rite of Ascent**, a two-minute guided climb from Wanderer to Keeper. Judge mode uses its own temporary state and never touches real progress.

We kept out the things that keep people scrolling: no notifications, no streaks, no badges, no infinite scroll and no AI-generated text.

## How we built it

**Stack:** Next.js (App Router) with TypeScript and Tailwind CSS, Zustand for the browser memory, GSAP for timelines (the Reach, rank-ups, the Rite) and Motion for component transitions, Howler and the Web Audio API for sound, Zod for validation, and Supabase (Postgres and auth) with Prisma for the optional social layer. It is deployed on Vercel.

**Building with Kiro.** We wrote the whole design first as a knowledge base: a vision doc, design rules, a final build spec, a glossary and a decision log. Then we condensed it into a Kiro steering file that is loaded into every session. It holds the glossary, the progression numbers, the palette and the "never" list. Because of that, every component, route and line of copy Kiro helped write used the same world: "Folio", not "article", and "Unfurl", not "read more". Every decision and every spec change went into `docs/decisions.md`, so later sessions never drifted.

**Wikipedia.** Openings come from the REST summary endpoint, and the full text, links and categories come from the Action API. Requests carry a descriptive `Api-User-Agent`, are cached in memory and in the browser, and the 30 curated Folios are bundled at build time so the demo never depends on one network call.

**Personalization without a model.** Interests are plain, transparent scoring. Every signal (reading, unfurling, ribbons, cabinets, candles, searches, doors) adds weight to a topic. Weights fade with a half-life of 14 days of activity, so your tastes can change:

$$
w_{\text{topic}}(t) = \sum_{i} s_i \cdot 2^{-\,\Delta d_i / 14}
$$

where $s_i$ is the weight of signal $i$ and $\Delta d_i$ is the number of active days since it happened. A Gallery page holds 18 cards, at most 5 come from any one seed, and a share $\varepsilon = 0.2$ of every page is exploration, so you are never shut inside a filter bubble.

**Progression.** All numbers live in one config file. A Folio counts as read after 20 active seconds, and active time pauses when you go idle or hide the tab. Rank thresholds are 8, 25, 60 and 120 points, and the higher ranks also need return days. The lantern grows with rank:

$$
r_{\text{lantern}} \in \{18\%,\ 26\%,\ 36\%,\ 48\%,\ 60\%\}\ \text{of the screen}
$$

**Art drawn in code.** There are no stock assets. Parchment, grain, hatching, halftone and the shaky ink line are all SVG filters (`feTurbulence` and `feDisplacementMap`). The starfield, the domed room, the Chamber banners and the maps are hand-written SVG. Sound is synthesized with Web Audio, so there are no audio licenses to worry about.

**The script.** Every label is real text with two renderings, the Archive's script and plain English. Each label has a stable threshold, and as your rank rises a larger share of labels resolves (0, 25, 50, 80 and 100 percent). The plain text always stays in the DOM for screen readers. **Clear Sight** shows everything in plain English at once.

**Backend safety.** Every table has Row Level Security on with no policies, so the public Supabase key can read and write nothing. Only server code touches the database, users are verified with `getUser()`, inputs go through Zod, and routes are rate limited. Three reports hide a note, Cabinet or letter.

## Challenges we ran into

- **Making a feed that does not trap you.** A recommender is easy to make addictive. We had to design one that helps you wander instead: paged by hand, a reason on every card, forced diversity and exploration, and nothing optimized for time on site.
- **Speed versus Wikipedia's etiquette.** Strictly serial requests made the first Gallery page take 13.8 seconds. We moved Gallery queries to a small pool of at most 3 concurrent requests with a 7-day cache and next-page prefetching, and kept reading and search requests serial.
- **Guest first, with accounts too.** Everything had to work with no sign-in, then merge cleanly when someone signs in later. The merge takes unions of sets, maxima of points and the latest settings, and imports local Cabinets with their ids so nothing duplicates.
- **A judge mode that never breaks the fiction.** Judges need to see Keeper in two minutes without wiping anyone's real progress. Real progress is set aside while the key is in use and restored when you return it. It is also never synced.
- **Script that is both mysterious and accessible.** An unreadable alphabet is great for mood and bad for usability. Keeping the plain text in the DOM, plus Clear Sight, reduced motion, Hush (mute), keyboard navigation and 4.5:1 contrast, let us keep both.
- **A small first load for a very visual app.** All the art is SVG and code, audio loads only after the first click, and the starfield is capped at 30 fps.

## Accomplishments that we're proud of

- **The Reach.** The first ten seconds, closing your hand on a star, set the whole tone without a single word.
- **A rank-up you feel instead of read.** The light widens, the sound dips and the labels ink themselves into English.
- **Lores and maps.** Any visitor can turn their own curiosity into a chamber with a wall and a hand-drawn map that fills in as they read.
- **A recommender you can understand.** No black box: every card tells you why it is there, and you can light, dim or make your own stars.
- **No AI and no stock art.** Every line of copy is hand-written, and every texture, room and map is drawn in code.
- **It still works with no account.** A guest gets the full Archive. The social layer is a choice, not a wall.

## What we learned

- **Friction can be a feature.** Paging by hand, at most three doors and a lantern that only shows part of the wall make people slow down and actually read.
- **A shared vocabulary is a strong tool when building with AI.** Writing the glossary and rules into Kiro steering once meant thousands of lines of code and copy stayed consistent.
- **Transparent beats clever** for personalization. A simple decaying score with stated reasons felt more trustworthy than anything opaque.
- **Wikipedia's APIs are generous** (summaries, extracts, links, categories, "more like this" search), and good caching makes them feel instant.
- **Accessibility and atmosphere can live together** if plain text is always underneath the style.

## What's next for Lanthorn

- **The real script.** Replace the runic placeholder with an original hand-drawn alphabet.
- **More Chambers,** and sharing lores publicly so others can walk your chambers and maps.
- **Reading in more languages** through other Wikipedia editions.
- **Offline reading** as an installable app, so the Archive works on a train with no signal.
- **Hand-painted art and sound** to replace parts of the code-drawn versions, with full credit in the Colophon.
- **Classroom and study-group lores,** so a teacher can build a chamber and a class can walk it together.
