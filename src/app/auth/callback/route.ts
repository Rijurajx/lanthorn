/**
 * Where every letter and Google sign-in returns: verification after sign up, a forgotten
 * password, and OAuth. Accepts both Supabase link styles (PKCE `code`, or `token_hash` + `type`
 * from a custom email template, which also works when the letter is opened on another device).
 */

import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { currentProfile } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";

const OTP_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const nextParam = url.searchParams.get("next") ?? "/study";
  // Only same-site paths, never an open redirect.
  let next = nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.includes("\\") ? nextParam : "/study";
  if (type === "recovery") next = "/auth/reset";

  const supabase = await supabaseServer();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type && OTP_TYPES.includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  if (ok) {
    await currentProfile().catch(() => null);
    if (next === "/auth/reset") return NextResponse.redirect(new URL("/auth/reset", url.origin));
    return NextResponse.redirect(new URL(`${next}${next.includes("?") ? "&" : "?"}lamp=taken`, url.origin));
  }
  // An expired or already-used letter. A reset letter sends them back to ask for another.
  return NextResponse.redirect(new URL(next === "/auth/reset" ? "/?lamp=reset-failed" : "/?lamp=failed", url.origin));
}
