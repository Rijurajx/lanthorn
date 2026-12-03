import { db } from "@/lib/db";
import { HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { cabinetCreate } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/** The signed-in visitor's cabinets with their items. */
export const GET = handle(async () => {
  const p = await requireProfile();
  const cabinets = await db.cabinet.findMany({
    where: { ownerId: p.id },
    orderBy: { createdAt: "asc" },
    include: { items: { orderBy: { addedAt: "desc" } } },
  });
  return json({ cabinets });
});

export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const input = await parse(req, cabinetCreate);
  limit(await db.cabinet.count({ where: { ownerId: p.id, createdAt: { gte: since(HOUR) } } }), 30);
  const existing = await db.cabinet.findUnique({ where: { id: input.id } });
  if (existing && existing.ownerId !== p.id) return json({ error: "That cabinet is not yours." }, 403);
  const cabinet = existing ?? (await db.cabinet.create({ data: { ...input, ownerId: p.id } }));
  return json({ cabinet });
});
