/** Input validation for every write that crosses the trust boundary (route handlers). */

import { z } from "zod";
import { LIMITS, RANKS } from "@/config/archive";
import { STARS } from "@/content/constellation";

const starIds = STARS.map((s) => s.id) as [string, ...string[]];

export const folioTitle = z
  .string()
  .trim()
  .min(1, "A Folio needs a name.")
  .max(255)
  .refine((t) => !/[<>{}\[\]|#]/.test(t), "That is not a Folio name.");

const thumb = z
  .object({
    src: z.string().url().max(1000).refine((u) => /^https:\/\/upload\.wikimedia\.org\//.test(u), "Plates come only from Wikimedia."),
    width: z.number().int().positive().max(10000),
    height: z.number().int().positive().max(10000),
  })
  .optional();

export const cabinetId = z.string().regex(/^c[a-z0-9]{6,40}$/, "That is not a cabinet.");

export const cardInput = z.object({
  title: folioTitle,
  displayTitle: z.string().trim().min(1).max(255),
  description: z.string().trim().max(300).optional(),
  thumb,
});

export const profilePatch = z.object({
  displayName: z.string().trim().min(1, "A name, please.").max(60).optional(),
  bio: z.string().trim().max(280).optional(),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/, "3 to 32 letters, numbers or dashes.")
    .optional(),
  rank: z.enum(RANKS).optional(),
  constellation: z.array(z.enum(starIds)).max(18).optional(),
});

export const cabinetCreate = z.object({
  id: cabinetId,
  name: z.string().trim().min(1).max(60),
  note: z.string().trim().max(280).default(""),
  isPublic: z.boolean().default(true),
});

export const cabinetPatch = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  note: z.string().trim().max(280).optional(),
  isPublic: z.boolean().optional(),
});

export const cabinetImport = z.object({
  cabinets: z
    .array(
      z.object({
        id: cabinetId,
        name: z.string().trim().min(1).max(60),
        note: z.string().trim().max(280).default(""),
        items: z.array(cardInput.extend({ at: z.number().optional() })).max(500),
      }),
    )
    .max(100),
});

export const candleInput = z.object({ title: folioTitle, lit: z.boolean() });
export const followInput = z.object({ handle: z.string().trim().toLowerCase().max(32), watch: z.boolean() });
export const noteInput = z.object({ title: folioTitle, body: z.string().trim().min(1, "Write something first.").max(LIMITS.marginaliaChars) });
export const reportInput = z.object({
  kind: z.enum(["note", "cabinet", "profile", "letter"]),
  targetId: z.string().trim().min(1).max(64),
  reason: z.string().trim().max(280).default(""),
});
export const letterInput = z.object({ body: z.string().trim().min(1).max(LIMITS.lastLetterChars) });
