/**
 * Ask for a lamp (sign up): username, email and password. Supabase sends the verification
 * letter; following it lands on /auth/callback. The username is reserved at once so two
 * visitors cannot both be promised the same name.
 */

import { ApiError, handle, json, parse } from "@/lib/api";
import { handleFree } from "@/lib/auth";
import { db } from "@/lib/db";
import { clientIp, MINUTE, throttle } from "@/lib/ratelimit";
import { signUpInput } from "@/lib/schemas";
import { siteOrigin } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase/server";

export const POST = handle(async (req: Request) => {
  const ip = await clientIp();
  throttle(`signup:${ip}`, 5, 15 * MINUTE);
  const input = await parse(req, signUpInput);
  if (!(await handleFree(input.username))) throw new ApiError(409, "That name is already carried by someone. Choose another.");

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: `${siteOrigin(req)}/auth/callback?next=${encodeURIComponent(input.next)}`,
      data: { username: input.username },
    },
  });
  if (error) {
    if (error.status === 429) throw new ApiError(429, "Too many letters at once. Wait a little, then try again.");
    if (/password/i.test(error.message)) throw new ApiError(400, "Choose a stronger password: longer, with letters and numbers.");
    console.error("[sign-up]", error.status, error.message);
    throw new ApiError(400, "The letter would not go. Try once more.");
  }

  // An address that already has an account comes back with no identities. Reply exactly as for
  // a new one, so the form never reveals who has an account.
  const user = data.user;
  if (user && (user.identities?.length ?? 0) > 0) {
    try {
      await db.profile.create({ data: { id: user.id, handle: input.username, displayName: input.username, email: input.email } });
    } catch (e: unknown) {
      if ((e as { code?: string }).code !== "P2002") throw e;
      // Lost a race for the name: the profile is made with a fallback name on first sign-in.
    }
  }
  return json({ ok: true });
});
