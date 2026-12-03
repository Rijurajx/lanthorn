/**
 * The Archive's script.
 *
 * Placeholder (docs/04 section 10): Latin letters are mapped to the Runic Unicode block
 * and rendered with Noto Sans Runic. When Sayan's real script exists as a Latin-mapped
 * font, set SCRIPT_MODE to "font": toScript() becomes the identity and only the
 * --font-script family changes. No component code changes.
 */

export const SCRIPT_MODE: "runic-placeholder" | "font" = "runic-placeholder";

const RUNIC: Record<string, string> = {
  a: "ᚨ", b: "ᛒ", c: "ᚲ", d: "ᛞ", e: "ᛖ", f: "ᚠ", g: "ᚷ", h: "ᚺ", i: "ᛁ",
  j: "ᛃ", k: "ᚴ", l: "ᛚ", m: "ᛗ", n: "ᚾ", o: "ᛟ", p: "ᛈ", q: "ᛩ", r: "ᚱ",
  s: "ᛋ", t: "ᛏ", u: "ᚢ", v: "ᚡ", w: "ᚹ", x: "ᛪ", y: "ᚤ", z: "ᛉ",
};

const DIACRITICS = /[\u0300-\u036f]/g;

export function toScript(text: string): string {
  if (SCRIPT_MODE === "font") return text;
  return text
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .split("")
    .map((ch) => RUNIC[ch.toLowerCase()] ?? (ch === " " ? "᛫" : ch))
    .join("");
}
