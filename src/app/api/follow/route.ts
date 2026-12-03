import { db } from "@/lib/db";
import { ApiError, HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { followInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/** Keep Watch over another visitor, or stop. */
export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const { handle: h, watch } = await parse(req, followInput);
  const other = await db.profile.findUnique({ where: { handle: h } });
  if (!other) throw new ApiError(404, "No one in the Archive answers to that name.");
  if (other.id === p.id) throw new ApiError(400, "You already keep watch over yourself.");
  if (watch) {
    limit(await db.follow.count({ where: { followerId: p.id, createdAt: { gte: since(HOUR) } } }), 100);
    await db.follow.upsert({
      where: { followerId_followeeId: { followerId: p.id, followeeId: other.id } },
      create: { followerId: p.id, followeeId: other.id },
      update: {},
    });
  } else {
    await db.follow.deleteMany({ where: { followerId: p.id, followeeId: other.id } });
  }
  return json({ ok: true, watching: watch });
});
