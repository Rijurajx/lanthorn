"use client";

/**
 * Every image becomes a Plate (docs/04 section 9): desaturated and warm-tinted toward ink brown
 * and parchment, a touch of halftone grain, a thin ink border, an italic caption and a slight,
 * consistent rotation so it feels set by hand. One component for every image in the Archive.
 * If there is no image, nothing broken is ever shown: an engraved ornament takes its place.
 */

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cleanCredit, getImageCredit, type PlateImage } from "@/lib/wiki";
import { hashString } from "@/lib/rng";

interface Props {
  title: string;
  image?: PlateImage;
  /** Plate number shown in the caption. */
  number?: number;
  className?: string;
  size?: "folio" | "card";
  showCredit?: boolean;
}

export function Plate({ title, image, number, className = "", size = "folio", showCredit = true }: Props) {
  const reduce = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [credit, setCredit] = useState<Partial<PlateImage> | undefined>(image?.license ? image : undefined);
  const h = hashString(title);
  const rotation = ((h % 9) - 4) * 0.25; // between -1 and +1 degree, stable per Folio
  const n = number ?? (h % 47) + 1;

  useEffect(() => {
    if (!showCredit || !image || image.license) return;
    let alive = true;
    void getImageCredit(title).then((c) => alive && setCredit(c));
    return () => {
      alive = false;
    };
  }, [title, image, showCredit]);

  const ratio = image ? Math.min(1.5, Math.max(0.62, image.height / image.width)) : 0.75;

  return (
    <figure className={`plate ${size === "card" ? "plate--card" : ""} ${className}`} style={{ rotate: `${rotation}deg` }}>
      <div className="plate-frame">
        <div className="plate-window" style={{ aspectRatio: `1 / ${ratio}` }}>
          {image && !failed ? (
            <motion.img
              src={image.src}
              alt=""
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className="plate-img"
              initial={false}
              animate={{ opacity: loaded ? 1 : 0, scale: loaded || reduce ? 1 : 1.04 }}
              transition={{ duration: 1.2, ease: [0.22, 0.61, 0.36, 1] }}
            />
          ) : (
            <EmptyPlate seed={h} />
          )}
          <span aria-hidden className="plate-halftone" />
        </div>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 text-[0.82rem] italic text-ink/75">
        <span>Plate {toRoman(n)}</span>
        {showCredit && credit && (credit.artist || credit.license) && (
          <a
            href={credit.descriptionUrl ?? "#"}
            target="_blank"
            rel="noreferrer"
            className="font-caps text-[0.62rem] not-italic tracking-[0.12em] text-ink/55 underline-offset-2 transition-colors hover:text-rubric hover:underline"
          >
            {[cleanCredit(credit.artist)?.slice(0, 48), credit.license].filter(Boolean).join(" · ")}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

function EmptyPlate({ seed }: { seed: number }) {
  const turns = 5 + (seed % 4);
  return (
    <svg viewBox="0 0 200 150" className="h-full w-full text-ink/40" aria-hidden>
      <rect width="200" height="150" fill="url(#crosshatch)" opacity="0.25" />
      <g filter="url(#ink-rough)" fill="none" stroke="currentColor" strokeWidth="1.2">
        <circle cx="100" cy="75" r="34" />
        <circle cx="100" cy="75" r="22" />
        {Array.from({ length: turns * 2 }, (_, i) => {
          const a = (i / (turns * 2)) * Math.PI * 2;
          return <line key={i} x1={100 + Math.cos(a) * 22} y1={75 + Math.sin(a) * 22} x2={100 + Math.cos(a) * 34} y2={75 + Math.sin(a) * 34} />;
        })}
        <path d="M100 41 L100 109 M66 75 L134 75" opacity="0.5" />
      </g>
    </svg>
  );
}

export function toRoman(n: number): string {
  const map: [number, string][] = [
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [v, s] of map) while (n >= v) {
    out += s;
    n -= v;
  }
  return out;
}
