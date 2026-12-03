import "server-only";

/**
 * The public origin used in email links. NEXT_PUBLIC_SITE_URL wins (set it on Vercel);
 * otherwise the request's own origin.
 */
export function siteOrigin(req: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  return env || new URL(req.url).origin;
}
