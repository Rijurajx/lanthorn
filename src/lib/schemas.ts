/** Input validation for every write that crosses the trust boundary (route handlers). */

import { z } from "zod";
import { LIMITS, RANKS } from "@/config/archive";
import { STAR_BY_ID } from "@/content/constellation";

/** A catalogue star, or one the visitor made (ids "u-" plus letters and digits). */
const starId = z.string().refine((id) => STAR_BY_ID.has(id) || /^u-[a-z0-9]{4,24}$/.test(id), "Not a star.");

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
  constellation: z.array(starId).max(80).optional(),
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

/* ---------- Taking the lamp (accounts) ---------- */

export const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/, "A name of 3 to 32 letters, numbers or dashes.");

export const emailAddress = z.string().trim().toLowerCase().max(320).email("That address will not carry a letter.");

/** Supabase hashes with bcrypt, which reads at most 72 bytes. */
export const password = z.string().min(8, "At least 8 characters.").max(72, "At most 72 characters.");

/** Same-site path to return to after a letter is followed. Never an open redirect. */
export const nextPath = z
  .string()
  .max(300)
  .refine((p) => p.startsWith("/") && !p.startsWith("//") && !p.includes("\\"), "Not a path in the Archive.")
  .default("/study");

export const signUpInput = z
  .object({ username, email: emailAddress, password, confirm: z.string(), next: nextPath })
  .refine((v) => v.password === v.confirm, { message: "The two passwords do not match.", path: ["confirm"] });

export const signInInput = z.object({
  /** A username or an email address. */
  identifier: z.string().trim().toLowerCase().min(3, "Your name or address, please.").max(320),
  password: z.string().min(1, "Your password, please.").max(72),
});

export const forgotInput = z.object({ identifier: z.string().trim().toLowerCase().min(3).max(320) });
