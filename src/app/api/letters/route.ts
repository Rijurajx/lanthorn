import { db } from "@/lib/db";
import { ApiError, HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { letterInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/**
 * The Last Letter. A Keeper writes one; the dark carries it to the next Keeper who asks.
 * GET returns the letter waiting for this visitor (assigning one if none yet), never their own.
 */
export const GET = handle(async () => {
  const p = await requireProfile();
  if (p.rank !== "keeper") throw new ApiError(403, "Letters find only Keepers.");
  const mine = await db.letter.findFirst({ where: { authorId: p.id }, orderBy: { createdAt: "desc" } });
  let received = await db.letter.findFirst({ where: { recipientId: p.id, hidden: false }, include: { author: { select: { handle: true, displayName: true } } } });
  if (!received) {
    const waiting = await db.letter.findFirst({
      where: { recipientId: null, hidden: false, authorId: { not: p.id } },
      orderBy: { createdAt: "asc" },
    });
    if (waiting) {
      // Claim it only if nobody else did in the meantime.
      const claimed = await db.letter.updateMany({ where: { id: waiting.id, recipientId: null }, data: { recipientId: p.id, deliveredAt: new Date() } });
      if (claimed.count === 1) {
        received = await db.letter.findUnique({ where: { id: waiting.id }, include: { author: { select: { handle: true, displayName: true } } } });
      }
    }
  }
  return json({
    received: received ? { id: received.id, body: received.body, author: received.author, createdAt: received.createdAt } : null,
    mine: mine ? { id: mine.id, body: mine.body, delivered: !!mine.recipientId } : null,
  });
});

export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  if (p.rank !== "keeper") throw new ApiError(403, "Only a Keeper may leave a Last Letter.");
  const { body } = await parse(req, letterInput);
  limit(await db.letter.count({ where: { authorId: p.id, createdAt: { gte: since(24 * HOUR) } } }), 3);
  const existing = await db.letter.findFirst({ where: { authorId: p.id, recipientId: null } });
  const letter = existing
    ? await db.letter.update({ where: { id: existing.id }, data: { body } })
    : await db.letter.create({ data: { authorId: p.id, body } });
  return json({ letter: { id: letter.id, body: letter.body, delivered: false } });
});
