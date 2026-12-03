# AGENTS.md

Guidance for any AI agent working in this repository.

## Project

Lanthorn ("An archive kept by lamplight."): a hand-crafted way to read Wikipedia, built for Kiroween 2026 (https://kiroween.devpost.com/, Costume Contest). Visitors explore three curated Chambers and then the wider Wikipedia ("Undervaults"). A browser-side memory promotes them through five ranks (Wanderer, Scribe, Acolyte, Warden, Keeper). Not an AI product. A social layer was added by the user (see `docs/05-scope-update-social-layer.md`): optional accounts, profiles (The Study), Pinterest-style Cabinets and a paged Gallery, follows, candles, notes and evolving interest-based personalization. The app is guest-first and works with no sign-in.

## Read first

1. `.kiro/steering/lanthorn-core.md`: condensed rules, loaded automatically.
2. `docs/04-final-build-spec.md`: **authoritative spec** for the Archive itself. It wins over docs 01 to 03.
2c. `docs/06-moodboard-and-stack.md`: moodboard translation, stack (Supabase, Prisma, GSAP, Motion), procedural textures.
2b. `docs/05-scope-update-social-layer.md`: user directive adding the social layer. It overrides doc 04 where they conflict (accounts, backend, feeds).
3. `docs/00-index.md`: sources and precedence.
4. `docs/open-questions.md` and `docs/decisions.md`: check before any choice that touches an open item.
5. `docs/01-build-brief.md`, `docs/02-vision-and-feeling.md`, `docs/03-design-details-and-rules.md`: mood and depth only. Where they differ from doc 04, doc 04 wins.

## Current phase

Knowledge base complete. The user has said to build now. Stack: Next.js (App Router), TypeScript, Tailwind CSS, Supabase with Prisma, GSAP and Motion, Zustand, Howler, Zod. No FastAPI.

## Rules for building

- Use the glossary everywhere (UI, code, copy): Folio, Chamber, Undervault, Plate, Unfurl, Ribbon, Marginalia, Scrying, Hush, and so on. Never expose "article", "bookmark", "search" or "mute" as primary labels. The plain word appears only as the quiet hint beneath.
- All user-facing copy lives in one strings file (name, plain hint, script-tier threshold). No hard-coded strings in components.
- All progression numbers (points, thresholds, timings, lantern percentages) live in one config file.
- All colors and fonts are design tokens (CSS custom properties). They are still pending Sayan's approval, so keep them swappable.
- No AI features, chatbots or generated text. Copy is hand-written. Draft copy from the spec is acceptable but must be flagged for Sayan to rewrite.
- Guest-first. Visitor data is stored in the browser and works with no account. Accounts are optional and sync data to the server. No third-party analytics. Never claim the Last Letter reaches other visitors until delivery works.
- No notifications, streaks, badges or infinite scroll anywhere, including the Gallery.
- Wikipedia requests: `Api-User-Agent`, in series, cached in memory and the browser, curated summaries prefetched and bundled. Attribution (CC BY-SA, link) on every Folio. Track image licenses for the Colophon.
- Every image goes through one reusable Plate component. Never render a raw image.
- UI strings render as real text with a script and a plain rendering. Plain text is always in the DOM. Folio text and the Archive's spoken lines are always plain English.
- Judge mode uses its own temporary state and never overwrites real progress.
- Rank changes are felt (sound, light, ink-settling strings, one line), never a banner.
- Accessibility is required: contrast 4.5:1, keyboard navigation, in-style focus, reduced-motion, mute, 44 px touch targets, no flashing.
- Performance: under about 3 MB before first interaction, starfield capped at 30 fps, audio and heavy art after first interaction.
- Assets: no Tolkien names, film stills, Middle-earth map, Tengwar or copyrighted audio. Check the license of every font, sound and image and record it for the Colophon.
- Follow the priority order P0, P1, P2 in the spec. Cut from the end of P2 first.
- Run the five tests (ten-second, squint, silence, stranger, default) before calling a screen done.
- Do not make destructive changes. Do not overwrite files you have not read.

## Documentation upkeep

- Record each decision in `docs/decisions.md` with its source.
- Move answered items out of `docs/open-questions.md`.
- If new material contradicts the spec, note it in `docs/open-questions.md` and ask the user.
- Keep this file and `.kiro/steering/lanthorn-core.md` consistent with `docs/04-final-build-spec.md`.

## Tech stack

Decided (see Current phase). Constraints that shaped it: static hosting is enough (no backend), layered SVG and canvas or CSS for the lantern, grain and starfield, Web Audio for sound, a font that can be swapped for the invented script, localStorage or IndexedDB for memory, installable on a mid-range phone with a small first load. 

## Code map

- `src/config/archive.ts`: the single config file (points, thresholds, timings, lantern reach, script share, limits, door scoring, interest model, social rank gates).
- `src/content/strings.ts`: every label (text, hint, resolve tier) and every Archive line. No copy elsewhere.
- `src/content/chambers.ts`: the three Chambers, curated Folios and draft teasers.
- `src/content/curated.json`: bundled snapshot of the 30 curated Folios (summary, intro, image credit). Regenerate with `node scripts/bundle-curated.mjs`.
- `src/lib/wiki.ts`: Wikipedia layer (serial queue, Api-User-Agent, memory and localStorage cache, bundle fallback).
- `src/lib/ascent.ts`: progress types, rank computation, judge-mode synthetic progress, interest decay.
- `src/lib/script.ts`: script mapping (runic placeholder, switch to "font" when the real script exists).
- `src/store/archive.ts`: Zustand memory store (persisted, judge mode saves real progress aside).
- `src/components/script/ScriptText.tsx`: label renderer with script, plain, hint and ink-settling.
- `src/components/providers/ArchiveProvider.tsx`: rehydration, session start, Clear Sight on `<html>`.
- `src/hooks/useActiveTime.ts`: Candlelight tracker.
- `src/lib/doors.ts`, `src/components/folio/WhisperedDoors.tsx`: Whispered Doors scoring and display. `GateCrossing.tsx`: first Undervault crossing. `MarginaliaParagraph.tsx`: private margin notes.
- `src/components/judge/`: StairPanel (Skeleton Key, rank steps, Return the key) and RiteRunner (scripted Rite of Ascent, about 2 minutes).
- `src/components/{scrying,chart,ribbons,colophon,keeper}/`: Scrying with Sealed results, the Chart (SVG, ink masks, ember path), the Ribbon Rack, the Colophon, the Keeper's Room and the Last Letter. Routes `/scrying`, `/chart`, `/ribbons`, `/colophon`, `/lamp`, `/wander`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

### Social layer (Supabase + Prisma)

- `prisma/schema.prisma`, `prisma/migrations/`: tables for profiles, synced memory, cabinets and items, candles, follows (Keep Watch), notes, letters, reports. RLS is enabled with no policies on every table, so the Supabase REST API (anon key) cannot reach them. Only server code touches the database.
- `prisma.config.ts`: CLI uses `DIRECT_URL` from `.env.local`. The app uses `DATABASE_URL` (pooled) through `src/lib/db.ts` (pg driver adapter). Generated client lives in `src/generated/prisma` (gitignored, made by `postinstall`).
- `src/proxy.ts`: refreshes the Supabase session cookie (Next 16 renamed middleware to proxy). Never blocks guests.
- `src/lib/auth.ts`: `currentProfile()` verifies the user with `getUser()` and creates a Profile on first sign-in.
- `src/lib/api.ts`, `src/lib/schemas.ts`: route helpers, Zod validation, rate limits.
- `src/app/api/*`: me, memory, cabinets (+ items, sync), candles, follow, notes, report, letters, gallery/social.
- `src/components/providers/SyncBridge.tsx`: merges browser memory with the account on sign-in, imports local cabinets, mirrors changes. Skips judge mode.
- Public pages: `/keeper/[handle]`, `/c/[id]`. Moderation: three reports hide a note, cabinet or letter.
- Rank stored on the profile is reported by the client (memory is client-side by design). Do not treat it as tamper-proof.
