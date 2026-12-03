# Decisions log (append only)

| Date | Decision | Source |
|---|---|---|
| 2026 (setup) | Project name is Lanthorn. Mapping to the brief's "The Archive" to be confirmed. | User |
| 2026 (setup) | Do not write app code until all 4 PDFs are digested and the scope is agreed. | User |
| 2026 (setup) | Knowledge base lives in `docs/`, always-on context in `.kiro/steering/`, agent rules in `AGENTS.md`. | Agent, user approved |
| 2026 (source 1) | Five ranks: Wanderer, Scribe, Acolyte, Warden, Keeper. | Brief section 6 |
| 2026 (source 1) | No accounts, no AI or generated text, browser-side memory only. | Brief sections 3 and 8 |
| 2026 (source 1) | Build order: Threshold, Chambers and live Folios, memory and ranks, Skeleton Key and Stair, then should-haves. | Brief section 12 |
| 2026 (source 2) | Mood reference is Lord of the Rings, used for mood only. No Tolkien names, film stills, maps, script or music. | Vision doc section 2 (from Sayan) |
| 2026 (source 2) | Hackathon priority: first ten seconds (The Reach), Threshold, first Folio, Skeleton Key. Then script resolves and Chart inks. Undervault crossing and Keeper moment kept simple. | Vision doc section 8 |
| 2026 (source 2) | Four things carry the look: typography, grain, lantern light, one beautiful Chart. Four sounds minimum. | Vision doc sections 5 and 6 |
| 2026 (source 2) | Max two typefaces per screen. One warm point per screen. Honor reduced-motion. Visible mute control. Sound starts off or very low and begins on the opening click. | Vision doc sections 5 to 7 |
| 2026 (source 2) | Proposed, not yet approved: palette, fonts, motto, script legibility by rank. Build them as swappable tokens. | Vision doc (marked proposed) |
| 2026 (source 3) | Room is a dusk room: dark space, parchment for what you read or touch, vignette between. | Design doc section 2 and 3 (Sayan) |
| 2026 (source 3) | Script becomes readable as the visitor ranks up. Typography feels like an old manuscript. Sound is quiet background with sparse foley. | Design doc section 2 (Sayan) |
| 2026 (source 3) | Three signature things get most of the craft: The Reach, the script, the Chart. Everything else simple and consistent. | Design doc section 1 |
| 2026 (source 3) | Priority when rules conflict: usability, then mood, then ornament. | Design doc section 13 |
| 2026 (source 3) | Every image passes through one plate treatment (duotone, grain, border, "Plate N" caption, slight rotation) in a single reusable component. | Design doc section 4 |
| 2026 (source 3) | Hackathon cut for the script: Latin-mapped font (or SVG per letter), 25 to 40 UI strings, five legibility levels. Folio body stays plain English. | Design doc section 6 |
| 2026 (source 3) | Hackathon cut for the Chart: one layered SVG, three regions, unseen, glimpsed and visited states, ember path, unrolling. No map libraries. | Design doc section 7 |
| 2026 (source 3) | Protect build steps 1 to 5 (tokens, Reach and Threshold, Folio, script, lantern and ranks). Cut from the end. | Design doc section 14 |
| 2026 (source 4) | Source 04 (Final Build Spec) is authoritative. It overrides sources 01 to 03 where they differ. | Spec header |
| 2026 (source 4) | Product name Lanthorn. Tagline "An archive kept by lamplight." Motto "To wander is to begin." Pending Sayan's approval. | Spec section 2 |
| 2026 (source 4) | Chambers: The Veiled Chamber (occult), The Hall of Echoes (myth), The Chamber of Dust (forgotten history). Ten Folios each, list in spec section 7. | Spec sections 2 and 7 |
| 2026 (source 4) | Points and thresholds: Scribe 8, Acolyte 25, Warden 60 (1 return day), Keeper 120 (3 distinct days). Action points per spec section 4. All in one config file. | Spec section 4 |
| 2026 (source 4) | A Folio counts as read after 20 active seconds. Inactivity pause after 20 seconds. Lingered means more than 40 active seconds. | Spec sections 3.5, 4, 5 |
| 2026 (source 4) | Lantern reach 18, 26, 36, 48, 60 percent of the screen by rank. Script readable 0, 25, 50, 80, 100 percent. | Spec section 4 |
| 2026 (source 4) | Whispered Doors: 3 doors, scoring +3 unseen, +2 shares link or category with a lingered Folio, +1 curated. Two top plus one surprise from another Chamber. | Spec section 5 |
| 2026 (source 4) | The Last Letter and all memory are local only. Never claim cross-visitor delivery. No accounts, no analytics. | Spec sections 3.10 and 6 |
| 2026 (source 4) | Script placeholder: Runic Unicode block with Noto Sans Runic, swapped later with no code change. Folio text and Archive spoken lines are always plain English. | Spec section 10 |
| 2026 (source 4) | Judge mode uses its own temporary state, never overwrites real progress, has a way out. Devpost description must say where the key is. | Spec section 3.12 and 16 |
| 2026 (source 4) | Priorities: P0 Reach, Threshold, 3 Chambers, Folio template, memory and ranks, lantern, script, tokens, Skeleton Key and Stair, mute. P1 Chart, Whispered Doors, Scrying and Sealed Folios, Undervault gate, Marginalia and Ribbons, Rite, ambient sound, Clear Sight, Begin Again, Colophon. P2 Depth, Tending and Last Letter, The Wander, known state, finer sound. | Spec section 15 |
| 2026 (source 4) | Performance: under about 3 MB before first interaction, starfield capped at 30 fps, audio and heavy art loaded after first interaction. | Spec section 14 |
| 2026 (user directive) | Add a social layer: accounts, profiles (The Study), Pinterest-style Cabinets and Gallery, follows, candles, notes, evolving personalization. Overrides the spec's "no accounts, no backend". Details and in-fiction mapping in `docs/05-scope-update-social-layer.md`. | User |
| 2026 (user directive) | Page count is 52. Nothing is missing. | User |
| 2026 (user directive) | Goal: ship the full product in one day, submit tomorrow. Stack preference: Next.js, TypeScript, Tailwind. Backend open (FastAPI, Node or other). Use quality design libraries. No generic AI-looking design. | User |
| 2026 (agent assumption) | Guest-first. Everything works with no sign-in. Signing in is optional and syncs. The Gallery is paged, not infinite. No notifications, streaks or badges. Personalization is transparent scoring, no LLM. | `docs/05` |
| 2026 (user) | Backend is Supabase (auth, Postgres, storage) with Prisma. No FastAPI. Deploy on Vercel. | User |
| 2026 (user) | Animation libraries: GSAP and Framer Motion (`motion`) both allowed. Split of duties in `docs/06`. | User |
| 2026 (agent) | Textures (parchment, ink, halftone, hatching, grain) are generated procedurally in code to avoid asset licensing and the template look. | `docs/06` |
| 2026 (user approved defaults) | Threshold seen from above (overhead round table). Only The Veiled Chamber lit at Wanderer. Unfurl locked until Scribe. | User |
| 2026 (user approved defaults) | Art drawn in code (SVG ink, hatching, parchment, halftone), swappable for Sayan's art later. Sound synthesized with Web Audio (no licenses). Draft teasers written by the agent, flagged for Sayan. | User |
| 2026 (user approved defaults) | Sign-in: email magic link plus Google, guest mode always. Social names Study, Cabinet, Gallery, Keep Watch, Light a Candle. Paged Gallery. Rank-gated social. Report, hide and rate limits for moderation. | User |
| 2026 (user) | The app must be responsive, with subtle micro-animations and pleasant interactions throughout. | User |
| 2026 (user approved) | Build order changed: Gallery feed, Constellation interest picker, recommendation engine and live Wikipedia cards come next (local-first, no backend). Then Scrying, Whispered Doors, Undervaults, Marginalia, Chart. Then Supabase auth and social when env vars arrive. Then judge mode, Colophon, polish, deploy. | User |
| 2026 (agent, for the user's feed priority) | The Gallery is open at every rank. Folios opened from the Gallery count as one step from the Chambers and open at any rank (the spec's Sealed rule still applies to Scrying, The Wander and deep links). Without this a new visitor's feed would be almost all locked cards. | Agent |
| 2026 (agent) | Feed is paged by an explicit "turn the page" control, not infinite scroll. Cards come from live Wikipedia (CirrusSearch morelike, link neighbourhoods, random with images), ranked by the decaying interest model with about 20 percent exploration and a per-source diversity cap. Every card shows why it was offered. | docs/05 |
| 2026 (agent) | Constellation (interest picker) appears the first time the visitor opens the Gallery, not after The Reach, so the opening stays wordless. Editable from the Gallery and the Study. | Agent |
| 2026 (agent, measured) | Gallery card queries use a pool of at most 3 concurrent requests instead of the single serial queue. Serial took 13.8 s for the first page (6 queries at 0.5 to 1.1 s each). Folio, Scrying and link requests stay serial. All results cached 7 days. The next page is prefetched in the background. Usability over the spec's serial rule, per its own priority order. | Agent |
| 2026 (agent) | Social data lives in Supabase Postgres via Prisma from server code only. RLS on with no policies (verified: anon REST reads return empty, writes are rejected). Auth: Supabase magic link and Google, verified server-side with getUser. Guests are never blocked. | Agent |
| 2026 (agent) | On sign-in the browser memory is merged with the account (unions, maxima, latest), local cabinets are imported with their client ids, then changes are mirrored as they happen. | Agent |
| 2026 (agent) | Notes on Folios are public comments (Scribe and above, signed in, 12 per hour). Private Marginalia stay private. The Last Letter is now delivered: a Keeper receives the oldest undelivered letter from another Keeper. | Agent |
| 2026 (agent) | Judge mode: the Skeleton Key on the Threshold table opens the Stair panel in place (no separate route). Real progress is set aside in `judge.saved` and restored by "Return the key". Escape only stops a running Rite. Verified: real progress unchanged after a full Rite and after rank switching; judge state is never synced. | Agent |
| 2026 (agent) | The Stair panel opens by default only on the Threshold and folds itself after a step is chosen, so the judge sees the Archive at that rank rather than the panel. | Agent |
| 2026 (agent) | Commons artist credits are cleaned (hidden licence spans removed, doubled names collapsed) at fetch, bundle and render time. | Agent |
| 2026 (user) | Accounts: sign up with username, email, password and confirm password, then a verification email; or Google. Sign in with username or email plus password, or Google. Forgotten password by email. Replaces the magic link. | User |
| 2026 (agent) | Sign up, sign in and forgot password go through our own routes (`/api/auth/*`). Usernames are resolved to emails on the server (private `profiles.email`), so no address reaches the browser. Sign-up and forgot replies never reveal whether an account exists. The username is reserved at sign-up. In-memory per-IP limits sit in front of Supabase's own. | Agent |
| 2026 (user) | The Gallery has a search bar. Results replace the feed while active, page with "Turn the page" (no infinite scroll), and clearing returns to the feed unchanged. Card actions have in-style tooltips (name plus plain hint). | User |
