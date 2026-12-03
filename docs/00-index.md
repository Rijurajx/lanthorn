# Lanthorn knowledge base index

Project: **Lanthorn**, a hand-crafted Wikipedia reader that remembers the visitor, for Kiroween 2026 (https://kiroween.devpost.com/). Category: Costume Contest.

## Sources received

| # | Source | Pages | Status | Notes |
|---|---|---|---|---|
| 1 | `docs/sources/01-archive-kiroween-build-brief.pdf` | 8 | Digested in `docs/01-build-brief.md` | Vision, principles, glossary, ranks, progression, data sources, scope |
| 2 | The Archive: Vision and Feeling (pasted into chat, no file copy) | 10 | Digested in `docs/02-vision-and-feeling.md` | Mood, lore, rank journey, palette, type, Chart, sound, key moments, design rules |
| 3 | The Archive: Design Details and Rules (pasted into chat, no file copy) | 13 | Digested in `docs/03-design-details-and-rules.md` | Indie spirit, palette hex tokens, plates, type, invented script, Chart states, sound, rank table, Folio layout, voice, tests, build order |
| 4 | Lanthorn: Final Build Spec (pasted into chat, no file copy) | 21 | Digested in `docs/04-final-build-spec.md` | AUTHORITATIVE. Final names, screens, points, ranks, algorithm, content, tokens, script, sound, copy deck, priorities |

Received: 4 PDFs, 52 pages (8 + 10 + 13 + 21). The user said 54, so two pages may be missing. Ask.

## Precedence

Source 04 (Final Build Spec) is authoritative. Where it differs from sources 01 to 03, source 04 wins. Sources 01 to 03 stay useful for mood and depth.

## Name

Resolved by source 04: the product is **Lanthorn** (tagline "An archive kept by lamplight."). Inside the fiction the place is "the Archive". Sayan still has to approve the name. A free-to-use check is required before registering anything.

## Scope update (user directive)

The user added a social layer on top of the spec (profiles, Pinterest-style Cabinets and Gallery, evolving personalization, backend). See `docs/05-scope-update-social-layer.md`. It overrides the spec's "no accounts, no backend" rule. The old section below is superseded.

## "Personalized social media" (superseded)

Source 04 has no social features, accounts or backend. Everything is local. The user's first message described Lanthorn as a personalized social media. This conflicts with all four sources. Ask the user before adding any social feature. Default: do not build any.

## Files

- `AGENTS.md`: rules for any agent working in this repo.
- `.kiro/steering/lanthorn-core.md`: always-loaded condensed context.
- `docs/01-build-brief.md`: full digest of source 1.
- `docs/02-vision-and-feeling.md`: full digest of source 2 (UI/UX and mood).
- `docs/03-design-details-and-rules.md`: full digest of source 3 (detailed design rules and tokens).
- `docs/04-final-build-spec.md`: **authoritative** digest of source 4.
- `docs/05-scope-update-social-layer.md`: user's social-layer directive, in-fiction mapping, personalization design, backend proposal.
- `docs/06-moodboard-and-stack.md`: moodboard reading, stack decisions (Supabase, Prisma, GSAP, Motion), procedural texture plan.
- `docs/open-questions.md`: unresolved decisions and conflicts. Update as PDFs arrive.
- `docs/decisions.md`: log of decisions made. Append only.

## Update protocol for each new PDF

1. Copy the PDF to `docs/sources/NN-name.pdf`.
2. Write `docs/NN-name.md` with a faithful digest.
3. Update this index, `open-questions.md`, `decisions.md`, and the steering and AGENTS.md files if anything changed.
4. Record contradictions with earlier sources explicitly. Do not silently overwrite.
