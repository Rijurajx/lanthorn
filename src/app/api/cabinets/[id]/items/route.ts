import { db } from "@/lib/db";
import { ApiError, HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { cabinetId, cardInput, folioTitle } from "@/lib/schemas";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

async function own(ctx: Ctx, profileId: string) {
  const id = cabinetId.parse((await ctx.params).id);
  const c = await db.cabinet.findUnique({ where: { id } });
  if (!c || c.ownerId !== profileId) throw new ApiError(404, "This cabinet is not in your Study.");
  return c;
}

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const p = await requireProfile();
  const c = await own(ctx, p.id);
  const card = await parse(req, cardInput);
  limit(await db.cabinetItem.count({ where: { cabinet: { ownerId: p.id }, addedAt: { gte: since(HOUR) } } }), 300);
  const item = await db.cabinetItem.upsert({
    where: { cabinetId_title: { cabinetId: c.id, title: card.title } },
    create: {
      cabinetId: c.id,
      title: card.title,
      displayTitle: card.displayTitle,
      description: card.description,
      thumbSrc: card.thumb?.src,
      thumbW: card.thumb?.width,
      thumbH: card.thumb?.height,
    },
    update: {},
  });
  await db.cabinet.update({ where: { id: c.id }, data: { updatedAt: new Date() } });
  return json({ item });
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const p = await requireProfile();
  const c = await own(ctx, p.id);
  const title = folioTitle.parse(new URL(req.url).searchParams.get("title") ?? "");
  await db.cabinetItem.deleteMany({ where: { cabinetId: c.id, title } });
  return json({ ok: true });
});
