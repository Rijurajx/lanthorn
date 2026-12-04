## How we used Kiro

We built Lanthorn in the **Kiro IDE**, mostly in Autopilot mode, in about two days. Our main strategy was **steering-first development**: write the world down once, then let Kiro build inside it.

### Steering docs: the strategy that made the biggest difference

Lanthorn has its own language. An article is a *Folio*, "read more" is *Unfurl*, a bookmark is a *Ribbon*, search is *Scrying* and mute is *Hush*. There are five ranks, exact point thresholds, eleven color tokens and a long "never" list (no streaks, no badges, no infinite scroll, no generated text). If any of that drifts, the illusion breaks.

So before writing any code we built a knowledge base in `docs/` (about 1,400 lines): the vision, design rules, a final build spec, a social-layer addendum, a moodboard reading and a decision log. Then we condensed it into one always-included steering file, `.kiro/steering/lanthorn-core.md`. It holds:

- the full glossary, plus the rule "never mix plain and fantasy names"
- every progression number (points, rank thresholds, lantern reach per rank, script legibility per rank)
- the palette, type scale, motion and sound rules
- the screen-by-screen layout and the P0, P1 and P2 priority order
- the "never" list and the accessibility and performance budgets

**The effect:** across 9 large commits, Kiro kept the same vocabulary in components, routes, copy and even code comments. It put every string in one file (`src/content/strings.ts`) and every number in one config (`src/config/archive.ts`) because the steering said so, without us repeating it each session.

We also kept an `AGENTS.md` with a code map, and an append-only `docs/decisions.md`. When we changed direction, for example adding the social layer, which overrode the original "no accounts" rule, we recorded the decision and its source. New sessions read it, so Kiro never reverted to the old rule.

### Spec-driven versus vibe coding

Our spec lived in `docs/04-final-build-spec.md`, with numbered sections and a priority list. We built phase by phase against it (foundation, then the Reach and Threshold, then Chambers and Folios, then the Gallery, social layer, judge mode and deploy). Each commit message maps to a spec phase.

On the last day we moved our judge-mode feature into Kiro's own spec format, `.kiro/specs/judge-mode/` (requirements in EARS form, design with a sequence diagram, and tasks traced to requirements). It is marked as written after implementation. Judge mode has the strictest rule in the project (it must never touch real progress), so we wanted it in a form Kiro can maintain and re-verify. Next time we would start every feature in this format. Tracing each task back to a requirement makes rules like "Escape stops the Rite but never exits judge mode" explicit before the code is written.

Vibe coding was better for craft work, such as tuning the lantern flicker, the ink-settling effect and the hand-drawn SVG rooms. The spec was better for rules.

### Agent hooks

We added two hooks in `.kiro/hooks/`:

- **Lint on save** (`PostFileSave` on `.ts` and `.tsx`) runs ESLint on `src`, so problems show up before the Vercel build instead of during it.
- **Glossary and strings guard** (`PostToolUse` on file writes) reminds the agent after each write to keep copy in the strings file, numbers in the config and the glossary in labels. We first tried it as a `PreToolUse` hook. It fired on every write, including docs, and slowed the agent down, so we moved it to run after writes. That way it acts as a check, not a gate.

### Debugging and verification with Kiro

Kiro measured before changing things. Strictly serial Wikipedia requests made the first Gallery page take 13.8 seconds. Kiro proposed a pool of at most three concurrent requests for the Gallery only, kept reading and search serial for Wikipedia's etiquette, and logged the trade-off. It also verified our Supabase lockdown by calling the public REST API with the anon key, confirming reads return nothing and writes are rejected, before we shipped the social layer.

### What we would do differently

Start in Kiro's spec format from day one, add hooks earlier (a type-check hook and a contrast checker for new color pairs), and try MCP servers for Supabase and the Wikipedia API.
