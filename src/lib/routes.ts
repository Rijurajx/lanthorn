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

export function folioHref(title: string, opts: { depth?: number; door?: boolean } = {}): string {
  const q = new URLSearchParams();
  if (opts.depth) q.set("d", String(opts.depth));
  if (opts.door) q.set("via", "door");
  const qs = q.toString();
  return `/folio/${folioSlug(title)}${qs ? `?${qs}` : ""}`;
}

export const chamberHref = (id: string) => `/chamber/${id}`;
