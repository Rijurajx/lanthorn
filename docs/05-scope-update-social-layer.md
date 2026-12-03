# Scope update 05: social layer (user directive, supersedes "no accounts, no backend")

Source: the user's direct instruction after reading all four PDFs. Not in the PDFs. Recorded here so every later session knows this was a deliberate change.

## What the user asked for

- Lanthorn follows an advanced social media profile setup with creating and interacting, like Pinterest.
- Automatic personalization flows that evolve with the user's changing interests, like social feeds do.
- Build the complete product today, submit tomorrow. No feature compromised. Fully polished UI/UX and functionality, market-launch quality.
- Use design libraries from GitHub or elsewhere. No generic "AI slop" design. UI/UX feel is the main concern.
- Preferred stack: Next.js, TypeScript, Tailwind CSS. Backend: FastAPI, Node or anything.

## Conflicts with the spec (flagged to the user)

Source 04 says: no accounts, no analytics, no backend, memory only in the browser, "Exploration, not engagement", no infinite feeds, no streaks, no pressure, Whispered Doors at most three, "nothing is ever a long list", and the Last Letter is local only. A Pinterest-style feed and server-side profiles go against these. The user's directive overrides the spec where they conflict. The mood, the fiction and the craft rules stay.

## Reconciliation (assumptions, in-fiction, open to the user's veto)

Keep the Archive's world and rules. Add the social layer inside it, using the same language and the same slow, quiet feel.

| Plain term | Lanthorn name | Hint | Notes |
|---|---|---|---|
| Profile | The Study | Profile | A visitor's own room: rank, Cabinets, Marginalia they chose to share, interests as a hand-inked "constellation" |
| Board or collection | A Cabinet | Collection | Pinterest board. Holds Folios as Plates. Public or private. |
| Save to a board | Place in a Cabinet | Save | Extends Ribbons. A Ribbon is a quick mark. A Cabinet is a curated set. |
| Public feed | The Gallery | Discover | Masonry wall of Plates from Cabinets, paged ("one page at a time"), not an infinite scroll. |
| Follow | Keep Watch | Follow | Follow a Keeper or a Cabinet |
| Like | Light a Candle | Like | Quiet, no counts shown above 99, no ranking by count alone |
| Comment | Leave a Note | Comment | Short, 280 characters, in Marginalia style |
| Sign in | Take the Lamp | Sign in | Optional. Guests keep everything local. Signing in syncs and unlocks sharing. |
| Interests | The Constellation | Interests | The visitor's evolving topics, shown as stars. Editable. |

- **Guest first.** The Reach, Chambers and Folios work with no account. Judges are never blocked by a sign-in wall. Signing in is optional and merges local memory into the account.
- **Last Letter** becomes real once a backend exists: the Keeper's letter can be delivered to the next Keeper. Update the copy only after it works. Never claim delivery before then.
- **Rank stays the spine.** Social features unlock by rank so the Ascent still matters: Acolyte can place Folios in Cabinets and see the Gallery, Warden can publish Cabinets and Keep Watch, Keeper can Tend (Kindle or Seal) and write the Last Letter. Wanderer and Scribe see a quiet teaser of the Gallery. (Assumption, adjustable in the config file.)
- **No engagement traps.** No notifications, no streaks, no badges, no infinite scroll, no "you might like" push. The Gallery is paged. Counts are quiet. Personalization exists to help someone wander, never to trap them.
- **Hand-written copy only.** Personalization is transparent scoring over Wikipedia categories. No generated text, no LLM.

## Personalization design (transparent, evolving, local-first)

Interest model per visitor:
- **Signals:** Folios read (weight by active seconds), unfurled, Ribbons, Cabinet placements, Candles lit, searches, Whispered Doors followed, Marginalia written.
- **Topics:** Wikipedia categories (Action API `prop=categories`, hidden categories excluded) plus the Chamber of origin. Keep a normalized topic key per category.
- **Weights:** each topic has a weight and a last-seen time. New signals add weight. Weights decay exponentially (half-life about 14 days of activity) so interests evolve and old ones fade.
- **Exploration:** about 20 percent of every page of the Gallery and of Whispered Doors is drawn outside the top topics (adjacent topics via shared categories, or a different Chamber), to avoid a filter bubble. This matches the spec's "one surprise from a different Chamber" rule.
- **Transparency:** The Constellation shows the top topics and lets the visitor mute or pin one. The Archive explains in-voice why a Folio was offered ("Offered because you lingered on Alchemy.") using fixed templates.
- **Cold start:** a hand-picked set of Cabinets per Chamber seeds the Gallery. The first Rank-up questions or choices can seed the Constellation (optional).
- **Signed out:** the model lives in the browser. Signed in: stored on the server so it follows the visitor.

## Backend (to confirm with the user)

- Needed for: accounts, Study profiles, Cabinets, Gallery, follows, candles, notes, Last Letter delivery, synced interest model.
- Candidate stack: Next.js route handlers (TypeScript) with Postgres. Hosting: Vercel plus Supabase (auth, Postgres, storage) is the fastest path. Needs the user to create a Supabase project and share URL and keys through environment variables (never in the repo).
- Fallback while keys are missing: local mode (browser storage) behind the same data interface, so the frontend does not depend on the server.
- FastAPI is not needed. A single TypeScript codebase is faster for one day.

## Feasibility note (honest)

The PDFs scoped about five days of work for the original product at P0 to P2. Adding accounts, profiles, a Pinterest-style gallery, follows, candles, notes and an evolving recommender raises it further. All of it in one day is not realistic at "polished, market-ready" quality. The plan is to build in strict priority order, keep every screen at the same craft bar, and decide at fixed checkpoints what is cut, rather than ship everything half-done. The spec's own rule applies: a few things polished fully beat many half-done.
