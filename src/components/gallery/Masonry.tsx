"use client";

/**
 * A stable masonry: each new card goes to the currently shortest column (estimated from its
 * image ratio), so turning the page appends without the whole wall reshuffling.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";

interface Item {
  key: string;
  /** Height relative to width, used to keep columns even. */
  ratio: number;
}

function columnsFor(width: number) {
  if (width >= 1500) return 5;
  if (width >= 1180) return 4;
  if (width >= 760) return 3;
  return 2;
}

export function Masonry<T extends Item>({ items, render, gap = 18 }: { items: T[]; render: (item: T, index: number) => ReactNode; gap?: number }) {
  const [cols, setCols] = useState(3);

  useEffect(() => {
    const update = () => setCols(columnsFor(window.innerWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const columns = useMemo(() => {
    const out: { item: T; index: number }[][] = Array.from({ length: cols }, () => []);
    const heights = new Array(cols).fill(0);
    items.forEach((item, index) => {
      let target = 0;
      for (let c = 1; c < cols; c++) if (heights[c] < heights[target] - 0.05) target = c;
      out[target].push({ item, index });
      heights[target] += item.ratio + 0.42; // the caption under each card
    });
    return out;
  }, [items, cols]);

  return (
    <div className="flex items-start" style={{ gap }}>
      {columns.map((col, c) => (
        <div key={c} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
          {col.map(({ item, index }) => (
            <div key={item.key}>{render(item, index)}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
