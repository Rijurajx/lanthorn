/** URLs for places in the Archive. Folio titles use Wikipedia's underscore form. */

export function folioSlug(title: string): string {
  return encodeURIComponent(title.replace(/ /g, "_"));
}

export function titleFromSlug(slug: string): string {
  try {
    return decodeURIComponent(slug).replace(/_/g, " ");
  } catch {
    return slug.replace(/_/g, " ");
  }
}

export function folioHref(title: string, opts: { depth?: number; door?: boolean; via?: "gallery" } = {}): string {
  const q = new URLSearchParams();
  if (opts.depth) q.set("d", String(opts.depth));
  if (opts.door) q.set("via", "door");
  else if (opts.via) q.set("via", opts.via);
  const qs = q.toString();
  return `/folio/${folioSlug(title)}${qs ? `?${qs}` : ""}`;
}

export const chamberHref = (id: string) => `/chamber/${id}`;

export const loreHref = (id: string) => `/lore/${id}`;
export const loreEditHref = (id: string) => `/lore/${id}/edit`;
export const chartHref = (map?: string) => (map ? `/chart?map=${encodeURIComponent(map)}` : "/chart");
