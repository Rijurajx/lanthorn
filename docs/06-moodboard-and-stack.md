# 06: Moodboard reading and stack decisions

Source: seven images pasted by the user, plus the stack choices below. The images are not saved in the repo (pasted into chat). The spec mentions nine references. The dragon painting and the glowing-bird painting have not been received.

**Rule from the spec stays:** mood only. Do not copy these images, use Tengwar, Middle-earth names or the map. Make our own versions.

## Stack decisions (user)

- Next.js (App Router), TypeScript, Tailwind CSS.
- Backend: **Supabase** (auth, Postgres, storage) with **Prisma** as the ORM. **No FastAPI.**
- Animation: **GSAP** and **Framer Motion** (package name `motion`, import from `motion/react`) are both allowed.
- Hosting: Vercel.
- Also installed by the agent: Zustand (state), Howler (audio), Zod (validation).

Division of labor for animation (agent's choice):
- GSAP: timelines and sequences, the Reach, rank-up, Rite of Ascent, ink effects, SVG path drawing (the Chart), scroll and parallax in the Threshold.
- Motion: React component transitions, presence and layout animation (tags, Folio unfurl, Gallery cards, panels, shared-element moves).
- Do not animate the same property with both.

## What each image says

1. **Blue calligraphic script over a small-caps English line on white** ("Not all those who wander are lost"). Ink-blue pen script, English beneath in wide-spaced small caps serif. This is the script-with-hint pattern. Large empty margins. Paper-light background, so the lighter side of the dusk room is valid (Folios, Chart).
2. **Parchment map, crinkled, sepia.** Hatched ink mountains, tiny tree clusters, thin ruled border with ornamental corners, ornate title cartouche top-left, compass rose bottom-right, place names in a hand, the map is turned on its side. Our Chart takes: border and corner ornaments, hatched mountain and wood marks, cartouche, compass, crinkle texture, sepia ink tones.
3. **Dark hall of colossal pillars, teal-blue stone.** One tiny staff-light, a small party for scale, a giant statue, glints of eyes high in the dark, stairs, bones and armor in the foreground. Painted illustration, not photographic. Takes: cold teal-blue stone, scale (the lantern is tiny), tiny eye-glints (ambient unease), steps and rubble. This is the Undervault look.
4. **Pen calligraphy on cream paper.** Script lines beside handwritten English in an uncial hand, dark ink, a slightly uneven baseline. Takes: ink-brown hand-lettered labels, the script and plain pairing placed side by side, imperfections are the point.
5. **Overhead view of a round table piled with papers beneath a domed mural with an opening of light.** A lone figure at the table, seen from behind. Takes: **the Threshold could be seen from above the round table** with the dome mural and the oval of light overhead. The clutter of papers is where Scrying, the Chart, the Ribbon Rack and the Skeleton Key live. (Proposal. The spec describes a round room, not the camera angle.)
6. **Person facing a cylindrical wall of script and blurred walkers.** Ink-blue handwriting and spiral lines, motion-blurred figures, pale room. Takes: the spiral of script, the walkers as blurred ink figures, ink-blue marginal scribbles, the scale of the wall against one person.
7. **Manga panels: open hand toward a bright star, then a fist.** Black and white screentone, hatching, a four-point star flare. This is The Reach. Takes: the hand gesture, halftone and hatched shading, a diffraction-spike star.
8. **Halftone newsprint face with galaxies in the eyes.** Grey-green tint, coarse halftone dots, a tear. Takes: halftone grain over images (Plates), cold tinted monochrome, a single luminous detail.

## Concrete design translations (no stock assets, generated in code)

To avoid asset licensing and the "template" look, build textures procedurally and keep art original:
- **Parchment:** SVG `feTurbulence` plus `feColorMatrix` and lighting (`feDiffuseLighting`) for fibers and creases. One reusable filter.
- **Ink bleed and settle:** SVG `feDisplacementMap` and blur that sharpens (GSAP animates the filter attributes). This is the signature effect.
- **Halftone and screentone:** CSS radial-gradient dot patterns with `mix-blend-mode`, or an SVG threshold filter, for Plates and shadows.
- **Hatching:** SVG `<pattern>` of thin angled lines, used for shading, mountains and the Undervault.
- **Grain:** one tiled noise PNG or data-URI, 4 to 6 percent opacity.
- **Lantern:** a radial mask (CSS `mask-image` driven by CSS variables for position and radius) over a dark layer, with a slow irregular flicker from layered sine noise.
- **Star with spikes:** SVG four-point star with a soft glow, twinkle driven by GSAP.
- **Walkers:** blurred ink silhouettes on the spiral, SVG path motion.
- **Map art:** hand-drawn feel from SVG paths with `feTurbulence`-displaced strokes. Mountains and trees are small reusable SVG symbols with hatching.
- **Script:** Runic placeholder now (Noto Sans Runic), real glyphs later. Pen-ink treatment: ink-blue on parchment, glow-blue on dark.
- **Cartouche, compass rose, corners:** original SVG drawing, in the manner of old maps (not copied from any image).

## Palette check against the images

The spec tokens fit: night blue-black (image 3), stone teal (image 3), parchment and ink brown (images 2 and 4), ink blue (images 1 and 6), lantern gold and ember as the only warmth. Image 5 adds a warm brown-orange glow in the dome. Treat as optional accent behind the opening of light, not a new token.

## Open

- The two missing references (dragon, glowing bird) would help the Chamber banners and the Keeper moment.
- Approve the overhead Threshold camera (image 5) versus a straight-on round room.
