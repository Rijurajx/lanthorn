"use client";

/**
 * A card on the Gallery wall: a Plate (or a page excerpt), its title, and the reason it was offered.
 * Quiet actions appear on hover or focus (always on touch): Light a Candle, Place in a Cabinet,
 * and Seal it from your Gallery. Nothing shows a count.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { audio } from "@/lib/audio";
import { reasonLine, type FeedCard } from "@/lib/recommend";
import { folioHref } from "@/lib/routes";
import { useArchive } from "@/store/archive";
import { FlameMark, SealMark } from "@/components/chrome/Icons";
import { Tooltip } from "@/components/chrome/Tooltip";
import { CARD_ACTIONS } from "@/content/strings";
import { CabinetPicker } from "./CabinetPicker";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function GalleryCard({ card, index, onHide }: { card: FeedCard; index: number; onHide: (card: FeedCard) => void }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const candles = useArchive((s) => s.progress.candles);
  const cabinets = useArchive((s) => s.progress.cabinets);
  const toggleCandle = useArchive((s) => s.toggleCandle);
  const [picker, setPicker] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const lit = candles.includes(card.key);
  const placed = cabinets.some((c) => c.items.some((i) => i.key === card.key));
  const href = `${folioHref(card.title, { depth: 1 })}&via=gallery`.replace("?&", "?");
  const rotate = ((index * 37) % 7 - 3) * 0.18;
  const showImage = !card.textOnly && card.thumb && !failed;

  return (
    <motion.article
      layout="position"
      className="gallery-card group relative"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22, filter: "blur(5px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(6px)", transition: { duration: 0.45 } }}
      transition={{ duration: 0.8, delay: (index % 18) * 0.045, ease: EASE }}
      style={{ rotate: `${rotate}deg` }}
    >
      <Link
        href={href}
        onClick={(e) => {
          e.preventDefault();
          audio.play("folio");
          router.push(href);
        }}
        className="paper block overflow-hidden rounded-[2px] outline-none transition-[transform,box-shadow] duration-700 ease-[var(--ease-weight)] group-hover:-translate-y-1 group-hover:shadow-[0_26px_50px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgba(230,181,102,0.28)] focus-visible:shadow-[0_0_0_2px_rgba(230,181,102,0.7)]"
      >
        {showImage ? (
          <div className="relative p-2 pb-0">
            <div className="relative overflow-hidden bg-parchment-shadow" style={{ aspectRatio: `${card.thumb!.width} / ${card.thumb!.height}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.thumb!.src}
                alt=""
                loading="lazy"
                decoding="async"
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
                className={`plate-img absolute inset-0 transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-weight)] group-hover:scale-[1.035] ${loaded ? "opacity-100" : "opacity-0"}`}
              />
              <span aria-hidden className="plate-halftone" />
              {!loaded && <span aria-hidden className="absolute inset-0 animate-pulse bg-parchment-shadow/60" />}
            </div>
          </div>
        ) : (
          <div className="px-5 pt-6">
            <p className="text-[1.02rem] leading-relaxed text-ink/85">
              <span className="float-left mr-1 font-display text-[2.6rem] leading-[0.8] text-rubric">{card.excerpt.charAt(0)}</span>
              {card.excerpt.slice(1, 220)}
              {card.excerpt.length > 220 ? "…" : ""}
            </p>
          </div>
        )}
        <div className="px-4 pb-4 pt-3">
          <h3 className="text-[1.08rem] leading-snug text-ink">{card.displayTitle}</h3>
          {card.description && <p className="mt-1 line-clamp-2 font-caps text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">{card.description}</p>}
          <p className="mt-2 text-[0.8rem] italic text-ink/50">
            {card.reason.kind === "watch" ? (
              <>
                Kept by{" "}
                <span
                  role="link"
                  tabIndex={0}
                  className="text-rubric/80 underline-offset-2 hover:underline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (card.reason.kind === "watch") router.push(`/keeper/${card.reason.handle}`);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && card.reason.kind === "watch") {
                      e.preventDefault();
                      e.stopPropagation();
                      router.push(`/keeper/${card.reason.handle}`);
                    }
                  }}
                >
                  {card.reason.label}
                </span>
              </>
            ) : (
              reasonLine(card.reason)
            )}
          </p>
        </div>
      </Link>

      <div className="gallery-actions flex gap-1">
        <IconButton
          tip={lit ? CARD_ACTIONS.candleOut : CARD_ACTIONS.candle}
          pressed={lit}
          onClick={() => {
            const nowLit = toggleCandle(card);
            if (nowLit) audio.play("candle");
          }}
        >
          <motion.span animate={lit && !reduce ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={{ duration: 0.6 }} className={lit ? "text-lantern" : "text-ink/60"}>
            <FlameMark size={20} />
          </motion.span>
        </IconButton>
        <div className="relative">
          <IconButton tip={placed ? CARD_ACTIONS.cabinetPlaced : CARD_ACTIONS.cabinet} pressed={placed} onClick={() => setPicker((v) => !v)}>
            <CabinetMark filled={placed} />
          </IconButton>
          <CabinetPicker card={card} open={picker} onClose={() => setPicker(false)} />
        </div>
        <IconButton
          tip={CARD_ACTIONS.seal}
          onClick={() => {
            audio.play("locked");
            onHide(card);
          }}
        >
          <span className="text-ink/55">
            <SealMark size={18} />
          </span>
        </IconButton>
      </div>

      <AnimatePresence>{lit && <CandleGlow />}</AnimatePresence>
    </motion.article>
  );
}

function IconButton({ tip, pressed, onClick, children }: { tip: { text: string; hint: string }; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Tooltip text={tip.text} hint={tip.hint} side="bottom">
    <button
      type="button"
      aria-label={tip.text}
      aria-pressed={pressed}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className="grid h-9 w-9 place-items-center rounded-full bg-parchment/90 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.6)] ring-1 ring-ink/15 backdrop-blur-[2px] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-parchment active:scale-90"
    >
      {children}
    </button>
    </Tooltip>
  );
}

function CabinetMark({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" className={filled ? "text-rubric" : "text-ink/60"} aria-hidden>
      <g filter="url(#ink-rough)">
        <rect x="6" y="5" width="20" height="23" rx="1" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.18 : 0} />
        <path d="M6 13h20M6 20.5h20" />
        <circle cx="16" cy="9" r="1" fill="currentColor" />
        <circle cx="16" cy="16.8" r="1" fill="currentColor" />
        <circle cx="16" cy="24.3" r="1" fill="currentColor" />
      </g>
    </svg>
  );
}

function CandleGlow() {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute -inset-3 -z-10 rounded-md bg-[radial-gradient(ellipse_at_80%_0%,rgba(230,181,102,0.22),transparent_60%)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
    />
  );
}
