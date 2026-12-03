import { db } from "@/lib/db";
import { HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { candleInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const { title, lit } = await parse(req, candleInput);
  if (lit) {
    limit(await db.candle.count({ where: { profileId: p.id, createdAt: { gte: since(HOUR) } } }), 200);
    await db.candle.upsert({ where: { profileId_title: { profileId: p.id, title } }, create: { profileId: p.id, title }, update: {} });
  } else {
    await db.candle.deleteMany({ where: { profileId: p.id, title } });
  }
  return json({ ok: true });
});
