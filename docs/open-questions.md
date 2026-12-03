# Open questions

Status key: OPEN, ANSWERED (move to `decisions.md` with the source).

## From source 1 (build brief)

- OPEN: Real project name and mapping of "The Archive" to "Lanthorn". Does the in-world name for the app become Lanthorn?
- OPEN: Is Lanthorn a "personalized social media"? The brief says no accounts, no feeds, local memory only. Need later PDFs to confirm what "social" means, if anything.
- OPEN: Final rank names (current ones agreed for now: Wanderer, Scribe, Acolyte, Warden, Keeper).
- OPEN: Names and themes of the three Chambers (planned themes: occult, myth, forgotten history).
- OPEN: Hand-picked Folios per Chamber.
- OPEN: Progression thresholds and weights (go in one config file, tune by feel).
- PARTLY ANSWERED by source 2: direction is set (Lord of the Rings mood, lantern in a dark space). Palette, typography and sounds are proposed only and not approved.
- OPEN: Content of the Keeper closing moment.
- OPEN: Tech stack and hosting. The brief does not specify. Expect architecture in later PDFs.

## Hackathon checks (confirm on Devpost before submitting)

- OPEN: Exact deadline.
- OPEN: Eligibility, including newly-built-for-hackathon rule.
- OPEN: Costume Contest judging criteria.
- OPEN: Submission requirements: how Kiro must be used, demo video, repository.

## From source 2 (vision and feeling)

- ANSWERED by source 3: dusk room. Dark space, parchment for anything read or touched.
- ANSWERED by source 3 (decision table): script becomes readable as the visitor ranks up. Mechanics still proposed.
- OPEN: Who designs the invented script, and how many letters are ready by the deadline? Minimum is 26 letters as SVG or font.
- OPEN: Approve palette, fonts (Cinzel Decorative, Uncial Antiqua, Almendra Display, IM Fell English, EB Garamond) and the motto. No hex values exist yet.
- OPEN: Which sounds to source (CC0 or royalty-free) and which to make. Hackathon minimum: ambient bed, page turn, gate, opening sound.
- OPEN: The nine inspiration images are not in the repo. Ask the user for the moodboard.
- OPEN: Names of the three Chambers (also open in source 1).
- OPEN: Tech for light, grain and star field (canvas, WebGL, or CSS and SVG layers). Decide at architecture time.
- NOTE: Source 2 mentions the Skeleton Key must stay in-fiction. Consistent with source 1, no conflict.
- NOTE: Source 2 still has no social features. The "personalized social media" framing remains unconfirmed.

## From source 3 (design details)

- OPEN: Approve the palette hex values and font candidates (still proposed). Contrast must be checked per pairing (4.5:1 for body).
- OPEN: Who designs the invented script and how many letters are ready. It must ship as a Latin-mapped font or SVG per letter. No asset exists yet.
- OPEN: Chamber names and their map shapes (mountain range, wood, coast of ink are examples).
- OPEN: The Archive's final name. Still "The Archive" in all three sources, never "Lanthorn".
- OPEN: Which sounds are recorded and which are sourced. Need a credits list.
- OPEN: Copy in Sayan's own voice. The sample lines are proposals.
- OPEN: Conflict to confirm. Source 01 says Wanderer Folios show short summaries only. Source 3 says every Folio shows 100 to 150 words with a "read on" unfurl. Proposed reading: Wanderer cannot unfurl the full Folio, Scribe and above can.
- OPEN: Source 02 says four sounds minimum. Source 3 says one loop, three or four foley, and mute. Treat as the same scope: one ambient loop, one page turn, one gate, one opening sound, plus mute.
- NOTE: Marginalia face. Source 02 says handwritten or italic. Source 3 narrows it to the body italic in ink blue.
- NOTE: Sources 1 to 3 never mention social features. If source 4 does not, ask the user to clarify what "personalized social media" means for Lanthorn.

## From source 4 (final build spec) and cross-source

Resolved by source 04 (source 04 wins):
- ANSWERED: Project name is Lanthorn (Sayan to approve). Chamber names are The Veiled Chamber, The Hall of Echoes, The Chamber of Dust. Rank names confirmed. Thresholds and points set (section 4). Curated Folios chosen (section 7). Palette and fonts set as tokens, still pending Sayan's approval. Keeper letter drafted. Lantern reach percentages set. Marginalia limit 280, Last Letter limit 500. Script placeholder is the Runic block with Noto Sans Runic.
- ANSWERED: Sound scope and copy deck exist. Source 01's "Whispered Doors scoring" is replaced by section 5 of source 04.

Still open:
- ANSWERED (user): the social layer is in scope. See `docs/05-scope-update-social-layer.md`.
- ANSWERED: 52 pages is correct.
- OPEN: Deadline and time zone. The plan assumes December 4. Confirm on Devpost. Also confirm eligibility, judging criteria and Kiro-use requirements. Check whether the Devpost page lists them (https://kiroween.devpost.com/).
- OPEN: Name availability check for "Lanthorn" (domain, trademarks) before registering anything.
- OPEN: Tech stack and hosting. Not in the spec. Needs a proposal and the user's approval.
- OPEN: Which Chamber is lit at Wanderer? "The first" is stated but not named. Assume The Veiled Chamber (listed first).
- OPEN: Acolyte behavior for Scrying and The Wander. The spec says Scribe and below are limited to Chambers and Warden and above are open. Assume Acolyte is limited to Chambers for Scrying (Sealed Folios beyond), with the two-step Undervault link allowance only through links.
- OPEN: Conflict between "Wanderer summaries only" (rank table) and the Folio spec (Opening plus Unfurl). Assume Wanderer sees the Opening only with Unfurl disabled, Scribe and up can Unfurl.
- OPEN: Does Wanderer's Folio count to the "+1 Unfurl" point? Moot if Unfurl is blocked at Wanderer.
- OPEN: Art production. Three hero pieces (Threshold scene, Chart, three Chamber banners). Who makes them, by when, and how consistent treatment is applied.
- OPEN: Script glyphs. Runic placeholder until then.
- OPEN: 30 Folio teasers must be written by Sayan. Until then use clearly marked draft teasers (but no lorem ipsum in the shipped build).
- OPEN: Sounds. What is recorded and what is sourced. Credits list.
- OPEN: The nine moodboard images are not in the repo.
- OPEN: The first Keeper's letter and all copy are proposals for Sayan to rewrite.

## From the social-layer directive (docs/05)

- PARTLY ANSWERED: Backend is Supabase plus Prisma on Vercel (user). Still need the Supabase project URL, anon key and database connection strings in `.env.local` and Vercel.
- OPEN: In-fiction names for the social features (Study, Cabinet, Gallery, Keep Watch, Light a Candle, Leave a Note, Take the Lamp, Constellation). Proposed, need approval.
- OPEN: Rank gating for social features (proposal in docs/05). Confirm.
- OPEN: Paged Gallery instead of an infinite Pinterest-style scroll, and no notifications. Chosen to stay consistent with the spec's "no infinite feeds". Confirm or override.
- OPEN: Moderation and safety for user-generated content (reports, blocking, profanity limits) before public launch. Minimum: report, hide, and rate limits.
- OPEN: Sign-in methods (email magic link, GitHub, Google). Guests must never be blocked.
- OPEN: The spec's judging risk. Source 04 treats "exploration, not engagement" as a principle. Social features may dilute the Costume Contest story. Devpost description should frame the Gallery as exploring, not scrolling.
- OPEN: Time. The original P0 to P2 plan was five days. Agree checkpoints for cuts.

## From the moodboard (docs/06)

- OPEN: Two references have not been received (dragon painting, glowing-bird painting).
- OPEN: Overhead Threshold camera (image 5) or straight-on round room. Proposed: overhead.
- OPEN: Pasted images are not stored in the repo. Add them to `docs/moodboard/` if wanted.
