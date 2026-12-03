import { db } from "@/lib/db";
import { ApiError, handle, json, requireProfile } from "@/lib/api";

export const dynamic = "force-dynamic";
const MAX_BYTES = 400_000;

export const GET = handle(async () => {
  const p = await requireProfile();
  const m = await db.memory.findUnique({ where: { profileId: p.id } });
  return json({ data: m?.data ?? null, updatedAt: m?.updatedAt ?? null });
});

export const PUT = handle(async (req: Request) => {
  const p = await requireProfile();
  const text = await req.text();
  if (text.length > MAX_BYTES) throw new ApiError(413, "Your memory is too heavy to carry at once.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError(400, "The Archive could not read that.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new ApiError(400, "That is not a memory.");
  await db.memory.upsert({ where: { profileId: p.id }, create: { profileId: p.id, data: data as object }, update: { data: data as object } });
  return json({ ok: true });
});
