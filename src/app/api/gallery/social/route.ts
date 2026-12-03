import { db } from "@/lib/db";
import { currentProfile } from "@/lib/auth";
import { handle, json } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * What other visitors bring to the Gallery:
 * - watched: Folios recently placed in public cabinets by people this visitor keeps watch over
 * - kept: Folios recently placed in anyone's public cabinets (the Archive's shared shelves)
 * Counts are used only to break ties, never shown.
 */
export const GET = handle(async () => {
  const me = await currentProfile();
  const watchedIds = me ? (await db.follow.findMany({ where: { followerId: me.id }, select: { followeeId: true } })).map((f) => f.followeeId) : [];

  const select = {
    title: true,
    displayTitle: true,
    description: true,
    thumbSrc: true,
    thumbW: true,
    thumbH: true,
    addedAt: true,
    cabinet: { select: { id: true, name: true, owner: { select: { handle: true, displayName: true } } } },
  } as const;

  const [watched, kept] = await Promise.all([
    watchedIds.length
      ? db.cabinetItem.findMany({
          where: { cabinet: { ownerId: { in: watchedIds }, isPublic: true, hidden: false } },
          orderBy: { addedAt: "desc" },
          take: 24,
          select,
        })
      : Promise.resolve([]),
    db.cabinetItem.findMany({
      where: { cabinet: { isPublic: true, hidden: false, ...(me ? { ownerId: { not: me.id } } : {}) } },
      orderBy: { addedAt: "desc" },
      take: 36,
      select,
    }),
  ]);

  return json({ watched, kept });
});
