"use client";

/** The Colophon: who made the Archive and with whose help. Every source, typeface and Plate credited. */

import { CHAMBERS, CHAMBER_ORDER } from "@/content/chambers";
import { COLOPHON } from "@/content/strings";
import { bundledSummary } from "@/lib/wiki";
import { useViewer } from "@/store/viewer";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ScriptText } from "@/components/script/ScriptText";
import { Ornament } from "@/components/folio/Ornament";

const FONTS = [
  { name: "Uncial Antiqua", by: "Astigmatic", role: "titles" },
  { name: "IM Fell English and IM Fell English SC", by: "Igino Marini", role: "the body of every Folio" },
  { name: "Noto Sans Runic", by: "Google", role: "the Archive's script, until its own is drawn" },
];

const TOOLS = [
  ["Next.js", "MIT"],
  ["React", "MIT"],
  ["Tailwind CSS", "MIT"],
  ["GSAP", "Standard no-charge licence"],
  ["Motion", "MIT"],
  ["Zustand", "MIT"],
  ["Zod", "MIT"],
  ["Supabase", "Apache 2.0"],
  ["Prisma", "Apache 2.0"],
];

export function ColophonView() {
  useLanternMode("read");
  const signed = useViewer((s) => s.status === "signed");
  const plates = CHAMBER_ORDER.flatMap((id) =>
    CHAMBERS[id].folios
      .map((f) => bundledSummary(f.title))
      .filter((s): s is NonNullable<typeof s> => !!s?.thumbnail)
      .map((s) => ({ title: s.displayTitle, img: s.thumbnail! })),
  );

  return (
    <main className="relative min-h-dvh px-3 pb-32 pt-20 sm:px-6 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_10%,#24282b_0%,#121a1f_45%,#0a0e13_85%)]" />
      <article className="paper folio relative mx-auto max-w-[46rem] rounded-[2px] px-6 pb-12 pt-12 sm:px-14">
        <header className="text-center">
          <ScriptText label="colophon" as="h1" tone="paper" className="font-display text-[clamp(1.8rem,5vw,2.6rem)] text-ink" />
          <p className="mx-auto mt-4 max-w-[46ch] italic text-ink/75">{"This Archive was made by hand, with the help of many others. Their names are here."}</p>
          <p className="mt-3 text-[0.95rem] text-ink/70">{COLOPHON.madeBy}</p>
        </header>

        <Ornament className="my-9" />

        <Section title={COLOPHON.sources}>
          <p>{COLOPHON.sourcesBody}</p>
        </Section>

        <Section title={COLOPHON.plates}>
          <p>{COLOPHON.platesBody}</p>
          <ul className="mt-4 space-y-2 text-[0.9rem]">
            {plates.map((p) => (
              <li key={p.title} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-ink/10 pb-1.5">
                <span>{p.title}</span>
                <a
                  href={p.img.descriptionUrl ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="font-caps text-[0.62rem] uppercase tracking-[0.12em] text-ink/60 underline-offset-2 hover:text-rubric hover:underline"
                >
                  {[p.img.artist?.slice(0, 60), p.img.license].filter(Boolean).join(" · ") || "Wikimedia Commons"}
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={COLOPHON.type}>
          <ul className="space-y-1.5">
            {FONTS.map((f) => (
              <li key={f.name}>
                <span className="text-ink">{f.name}</span>, by {f.by}, for {f.role}. <span className="italic text-ink/65">SIL Open Font Licence.</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={COLOPHON.sound}>
          <p>{COLOPHON.soundBody}</p>
        </Section>

        <Section title={COLOPHON.art}>
          <p>{COLOPHON.artBody}</p>
        </Section>

        <Section title={COLOPHON.tools}>
          <p className="text-[0.95rem]">
            {TOOLS.map(([name, lic], i) => (
              <span key={name}>
                {name} <span className="italic text-ink/60">({lic})</span>
                {i < TOOLS.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </Section>

        <Ornament className="my-9" />

        <p className="text-center italic text-ink/75">{signed ? COLOPHON.memorySigned : COLOPHON.memoryGuest}</p>
        <p className="mt-3 text-center italic text-ink/75">{COLOPHON.noAi}</p>
      </article>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-2 font-caps text-[0.8rem] uppercase tracking-[0.2em] text-rubric">{title}</h2>
      <div className="leading-relaxed text-ink/85">{children}</div>
    </section>
  );
}
