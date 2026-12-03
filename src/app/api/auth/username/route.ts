/** Whether a username is still free, for the sign-up form. */

import { handle, json } from "@/lib/api";
import { handleFree } from "@/lib/auth";
import { clientIp, MINUTE, throttle } from "@/lib/ratelimit";
import { username } from "@/lib/schemas";

export const GET = handle(async (req: Request) => {
  throttle(`username:${await clientIp()}`, 60, MINUTE);
  const r = username.safeParse(new URL(req.url).searchParams.get("name") ?? "");
  if (!r.success) return json({ free: false, reason: r.error.issues[0]?.message });
  return json({ free: await handleFree(r.data) });
});
