import "server-only";

/**
 * Best-effort, in-memory limits for the account routes (sign up, sign in, forgotten password).
 * Each server instance keeps its own window, so this slows guessing rather than stopping it;
 * Supabase Auth applies its own limits behind it.
 */

import { headers } from "next/headers";
import { ApiError } from "./api";

const windows = new Map<string, number[]>();

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/** Throws 429 if `key` has been used `max` times within `windowMs`. */
export function throttle(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const hits = (windows.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) throw new ApiError(429, "Slowly. The Archive needs a moment. Try again in a few minutes.");
  hits.push(now);
  windows.set(key, hits);
  if (windows.size > 5000) {
    for (const [k, v] of windows) if (!v.some((t) => now - t < windowMs)) windows.delete(k);
  }
}

export const MINUTE = 60 * 1000;
