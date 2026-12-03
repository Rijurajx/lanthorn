import "server-only";

/**
 * Who is asking. Identity comes from Supabase Auth (verified with getUser, never trusted from
 * the client). A Profile is created the first time a visitor takes the lamp.
 */

import type { User } from "@supabase/supabase-js";
import { db } from "./db";
import { supabaseServer } from "./supabase/server";

export async function currentUser(): Promise<User | null> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

function baseHandle(user: User): string {
  const fromMeta = (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined);
  const raw = (fromMeta ?? user.email?.split("@")[0] ?? "wanderer").toLowerCase();
  const clean = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return clean.length >= 3 ? clean : `wanderer-${clean}`.replace(/-+$/, "");
}

/** The signed-in visitor's Profile, created on first use. */
export async function currentProfile() {
  const user = await currentUser();
  if (!user) return null;
  const existing = await db.profile.findUnique({ where: { id: user.id } });
  if (existing) return existing;

  const base = baseHandle(user);
  const displayName = ((user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined) ?? "A Wanderer").slice(0, 60);
  for (let attempt = 0; attempt < 6; attempt++) {
    const handle = attempt === 0 ? base : `${base.slice(0, 24)}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      return await db.profile.create({ data: { id: user.id, handle, displayName } });
    } catch (e: unknown) {
      const code = (e as { code?: string }).code;
      if (code === "P2002") {
        const again = await db.profile.findUnique({ where: { id: user.id } });
        if (again) return again;
        continue; // handle taken, try another
      }
      throw e;
    }
  }
  throw new Error("Could not create a profile");
}

export type ProfileRow = NonNullable<Awaited<ReturnType<typeof currentProfile>>>;
