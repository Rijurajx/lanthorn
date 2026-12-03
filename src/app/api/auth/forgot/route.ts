/**
 * A lost password: sends a letter with a link to choose a new one. Always replies the same way,
 * so it never reveals whether an account exists.
 */

import { handle, json, parse } from "@/lib/api";
import { emailFor } from "@/lib/auth";
import { clientIp, MINUTE, throttle } from "@/lib/ratelimit";
import { forgotInput } from "@/lib/schemas";
import { siteOrigin } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase/server";

export const POST = handle(async (req: Request) => {
  const ip = await clientIp();
  throttle(`forgot:${ip}`, 4, 15 * MINUTE);
  const input = await parse(req, forgotInput);
  const email = await emailFor(input.identifier);
  if (email) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteOrigin(req)}/auth/callback?next=${encodeURIComponent("/auth/reset")}`,
    });
    if (error) console.error("[forgot]", error.status, error.message);
  }
  return json({ ok: true });
});
