import { db } from "@/lib/db";
import { ApiError, handle, json, parse, requireProfile } from "@/lib/api";
import { cabinetId, cabinetPatch } from "@/lib/schemas";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

async function own(ctx: Ctx, profileId: string) {
  const id = cabinetId.parse((await ctx.params).id);
  const c = await db.cabinet.findUnique({ where: { id } });
  if (!c || c.ownerId !== profileId) throw new ApiError(404, "This cabinet is not in your Study.");
  return c;
}

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const p = await requireProfile();
  const c = await own(ctx, p.id);
  const input = await parse(req, cabinetPatch);
  return json({ cabinet: await db.cabinet.update({ where: { id: c.id }, data: input }) });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const p = await requireProfile();
  const c = await own(ctx, p.id);
  await db.cabinet.delete({ where: { id: c.id } });
  return json({ ok: true });
});
