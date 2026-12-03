/** Finishes a magic link or Google sign-in, then returns the visitor where they were. */

import { NextResponse } from "next/server";
import { currentProfile } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/study";
  // Only same-site paths, never an open redirect.
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/study";

  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await currentProfile().catch(() => null);
      return NextResponse.redirect(new URL(`${next}${next.includes("?") ? "&" : "?"}lamp=taken`, url.origin));
    }
  }
  return NextResponse.redirect(new URL("/?lamp=failed", url.origin));
}
