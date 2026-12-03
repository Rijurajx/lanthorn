import { db } from "@/lib/db";
import { handle, json, parse, requireProfile } from "@/lib/api";
import { cabinetImport } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/**
 * Carries a guest's local cabinets into their account when they take the lamp.
 * Cabinets already owned by someone else are skipped, never overwritten.
 */
export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const { cabinets } = await parse(req, cabinetImport);
  for (const c of cabinets) {
    const existing = await db.cabinet.findUnique({ where: { id: c.id } });
    if (existing && existing.ownerId !== p.id) continue;
    if (!existing) await db.cabinet.create({ data: { id: c.id, ownerId: p.id, name: c.name, note: c.note } });
    if (c.items.length) {
      await db.cabinetItem.createMany({
        data: c.items.map((i) => ({
          cabinetId: c.id,
          title: i.title,
          displayTitle: i.displayTitle,
          description: i.description,
          thumbSrc: i.thumb?.src,
          thumbW: i.thumb?.width,
          thumbH: i.thumb?.height,
          addedAt: i.at ? new Date(i.at) : undefined,
        })),
        skipDuplicates: true,
      });
    }
  }
  const all = await db.cabinet.findMany({ where: { ownerId: p.id }, orderBy: { createdAt: "asc" }, include: { items: { orderBy: { addedAt: "desc" } } } });
  return json({ cabinets: all });
});
