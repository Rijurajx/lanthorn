import { db } from "@/lib/db";
import { currentProfile } from "@/lib/auth";
import { ApiError, HOUR, handle, json, limit, parse, requireProfile, since } from "@/lib/api";
import { folioTitle, noteInput } from "@/lib/schemas";

export const dynamic = "force-dynamic";

/** Notes left on a Folio by other visitors, newest first. */
export const GET = handle(async (req: Request) => {
  const title = folioTitle.parse(new URL(req.url).searchParams.get("title") ?? "");
  const me = await currentProfile();
  const notes = await db.note.findMany({
    where: { title, hidden: false },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { author: { select: { handle: true, displayName: true, rank: true } } },
  });
  return json({
    notes: notes.map((n) => ({
      id: n.id,
      body: n.body,
      createdAt: n.createdAt,
      author: n.author,
      mine: me?.id === n.authorId,
    })),
  });
});

export const POST = handle(async (req: Request) => {
  const p = await requireProfile();
  const { title, body } = await parse(req, noteInput);
  limit(await db.note.count({ where: { authorId: p.id, createdAt: { gte: since(HOUR) } } }), 12);
  if (/https?:\/\//i.test(body) && (body.match(/https?:\/\//gi)?.length ?? 0) > 1) throw new ApiError(400, "Too many roads out of one note.");
  const note = await db.note.create({ data: { authorId: p.id, title, body } });
  return json({ note: { id: note.id, body: note.body, createdAt: note.createdAt, author: { handle: p.handle, displayName: p.displayName, rank: p.rank }, mine: true } });
});

export const DELETE = handle(async (req: Request) => {
  const p = await requireProfile();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const n = await db.note.findUnique({ where: { id } });
  if (!n || n.authorId !== p.id) throw new ApiError(404, "That note is not yours to take back.");
  await db.note.delete({ where: { id } });
  return json({ ok: true });
});
