import { db } from "@/lib/db";
import { currentProfile } from "@/lib/auth";
import { ApiError, handle, json, parse, requireProfile } from "@/lib/api";
import { profilePatch } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const p = await currentProfile();
  if (!p) return json({ profile: null });
  const [watching, watchers] = await Promise.all([
    db.follow.count({ where: { followerId: p.id } }),
    db.follow.count({ where: { followeeId: p.id } }),
  ]);
  return json({ profile: { ...p, watching, watchers } });
});

export const PATCH = handle(async (req: Request) => {
  const p = await requireProfile();
  const input = await parse(req, profilePatch);
  if (input.handle && input.handle !== p.handle) {
    const taken = await db.profile.findUnique({ where: { handle: input.handle } });
    if (taken) throw new ApiError(409, "That name is already kept by another.");
  }
  const updated = await db.profile.update({ where: { id: p.id }, data: input });
  return json({ profile: updated });
});
