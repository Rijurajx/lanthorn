import { db } from "@/lib/db";
import { HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { reportInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";
const HIDE_AT = 3;

/** A visitor reports something unkind. Three separate reports hide it until someone looks. */
export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const { kind, targetId, reason } = await parse(req, reportInput);
  limit(await db.report.count({ where: { reporterId: p.id, createdAt: { gte: since(24 * HOUR) } } }), 30);
  await db.report.upsert({
    where: { reporterId_kind_targetId: { reporterId: p.id, kind, targetId } },
    create: { reporterId: p.id, kind, targetId, reason },
    update: { reason },
  });
  const count = await db.report.count({ where: { kind, targetId, resolved: false } });
  if (count >= HIDE_AT) {
    if (kind === "note") await db.note.updateMany({ where: { id: targetId }, data: { hidden: true } });
    if (kind === "cabinet") await db.cabinet.updateMany({ where: { id: targetId }, data: { hidden: true } });
    if (kind === "letter") await db.letter.updateMany({ where: { id: targetId }, data: { hidden: true } });
  }
  return json({ ok: true });
});
