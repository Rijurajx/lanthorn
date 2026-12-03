"use client";

/** A wall of Plates for a cabinet someone else has shared. */

import Link from "next/link";
import { motion } from "motion/react";
import { folioHref } from "@/lib/routes";
import { Masonry } from "@/components/gallery/Masonry";

export interface PublicItem {
  title: string;
  displayTitle: string;
  description: string | null;
  thumbSrc: string | null;
  thumbW: number | null;
  thumbH: number | null;
}

export function PublicCabinetWall({ items }: { items: PublicItem[] }) {
  if (!items.length) return <p className="text-center italic text-parchment/60">This cabinet is still empty.</p>;
  return (
    <Masonry
      items={items.map((i) => ({ ...i, key: i.title, ratio: i.thumbW && i.thumbH ? i.thumbH / i.thumbW : 0.5 }))}
      render={(item, i) => (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}>
          <Link href={`${folioHref(item.title, { depth: 1 })}&via=gallery`} className="paper group block overflow-hidden rounded-[2px] transition-transform duration-700 hover:-translate-y-1">
            {item.thumbSrc && item.thumbW && item.thumbH && (
              <div className="relative m-2 mb-0 overflow-hidden bg-parchment-shadow" style={{ aspectRatio: `${item.thumbW} / ${item.thumbH}` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumbSrc} alt="" loading="lazy" className="plate-img absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-[1.035]" />
                <span aria-hidden className="plate-halftone" />
              </div>
            )}
            <div className="px-4 pb-4 pt-3">
              <h3 className="text-[1.05rem] leading-snug text-ink">{item.displayTitle}</h3>
              {item.description && <p className="mt-1 line-clamp-2 font-caps text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">{item.description}</p>}
            </div>
          </Link>
        </motion.div>
      )}
    />
  );
}
