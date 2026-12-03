/**
 * Take up your lamp (sign in) with a username or email and a password. The username is turned
 * into an email on the server, so no visitor's address is ever sent to the browser.
 */

import { ApiError, handle, json, parse } from "@/lib/api";
import { currentProfile, emailFor } from "@/lib/auth";
import { clientIp, MINUTE, throttle } from "@/lib/ratelimit";
import { signInInput } from "@/lib/schemas";
import { supabaseServer } from "@/lib/supabase/server";

const WRONG = "That name and password do not open the lamp.";

export const POST = handle(async (req: Request) => {
  const ip = await clientIp();
  throttle(`signin:${ip}`, 10, 10 * MINUTE);
  const input = await parse(req, signInInput);
  throttle(`signin-id:${input.identifier}`, 8, 10 * MINUTE);

  const email = await emailFor(input.identifier);
  if (!email) throw new ApiError(401, WRONG);
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password: input.password });
  if (error) {
    if (error.code === "email_not_confirmed") throw new ApiError(403, "Follow the letter we sent first, then come back.");
    if (error.status === 429) throw new ApiError(429, "Slowly. The Archive needs a moment.");
    throw new ApiError(401, WRONG);
  }
  await currentProfile().catch(() => null);
  return json({ ok: true });
});
