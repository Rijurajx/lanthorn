import "server-only";

/**
 * Small helpers for route handlers: JSON replies, validation, auth gates and rate limits.
 * Errors speak in the Archive's voice and never leak internals.
 */

import { NextResponse } from "next/server";
import type { z } from "zod";
import { currentProfile, type ProfileRow } from "./auth";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const json = (data: unknown, init?: number | ResponseInit) =>
  NextResponse.json(data, typeof init === "number" ? { status: init } : init);

export async function parse<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "The Archive could not read that.");
  }
  const r = schema.safeParse(body);
  if (!r.success) throw new ApiError(400, r.error.issues[0]?.message ?? "That is not quite right.");
  return r.data;
}

export async function requireProfile(): Promise<ProfileRow> {
  const p = await currentProfile();
  if (!p) throw new ApiError(401, "Take the lamp first.");
  return p;
}

/** Wraps a handler so thrown ApiErrors become clean JSON replies. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof ApiError) return json({ error: e.message }, e.status);
      console.error("[api]", e);
      return json({ error: "Something in the dark went wrong. Try once more." }, 500);
    }
  };
}

/** Simple windowed limit: throws if `count` already reached `max`. */
export function limit(count: number, max: number) {
  if (count >= max) throw new ApiError(429, "Slowly. The Archive needs a moment.");
}

export const HOUR = 60 * 60 * 1000;
export const since = (ms: number) => new Date(Date.now() - ms);
