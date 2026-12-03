// Fetches the 30 curated Folios (summary, introduction, lead image credit) and writes
// src/content/curated.json so the demo never hinges on one live request (docs/04 section 8).
// Run: node scripts/bundle-curated.mjs
// Requests run in series with a descriptive User-Agent, as Wikimedia asks.

import { writeFile, readFile } from "node:fs/promises";

const UA = "Lanthorn/0.1 (https://github.com/Rijurajx/lanthorn; Kiroween hackathon build script)";
const REST = "https://en.wikipedia.org/api/rest_v1";
const ACTION = "https://en.wikipedia.org/w/api.php";

const src = await readFile(new URL("../src/content/chambers.ts", import.meta.url), "utf8");
const titles = [...src.matchAll(/\{ title: "([^"]+)", teaser:/g)].map((m) => m[1]);
if (titles.length !== 30) console.warn(`Expected 30 titles, found ${titles.length}`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.json();
    if (res.status === 404) throw new Error(`404 ${url}`);
    await sleep(800 * (attempt + 1));
  }
  throw new Error(`failed ${url}`);
}
const action = (p) => `${ACTION}?${new URLSearchParams({ format: "json", formatversion: "2", ...p })}`;
const strip = (v) => {
  if (!v) return undefined;
  const t = v.replace(/<(\w+)[^>]*(?:display:\s*none|licensetpl)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const h = t.length / 2;
  return t.length % 2 === 0 && t.slice(0, h) === t.slice(h) ? t.slice(0, h).trim() : t || undefined;
};

const out = {};
const problems = [];
for (const requested of titles) {
  try {
    const r = await json(`${REST}/page/summary/${encodeURIComponent(requested.replace(/ /g, "_"))}?redirect=true`);
    const summary = {
      title: r.title,
      displayTitle: (r.displaytitle ?? r.title).replace(/<[^>]+>/g, ""),
      description: r.description,
      extract: r.extract ?? "",
      thumbnail: r.thumbnail && { src: r.thumbnail.source, width: r.thumbnail.width, height: r.thumbnail.height },
      original: r.originalimage && { src: r.originalimage.source, width: r.originalimage.width, height: r.originalimage.height },
      pageUrl: r.content_urls?.desktop?.page,
      kind: r.type === "disambiguation" ? "disambiguation" : r.type === "standard" ? "standard" : "other",
    };
    if (summary.kind !== "standard") problems.push(`${requested}: type ${r.type}`);

    const ex = await json(action({ action: "query", prop: "extracts", exintro: "1", explaintext: "1", redirects: "1", titles: r.title }));
    const intro = (ex.query?.pages?.[0]?.extract ?? "")
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const pi = await json(action({ action: "query", prop: "pageimages", piprop: "name", redirects: "1", titles: r.title }));
    const file = pi.query?.pages?.[0]?.pageimage;
    if (file && summary.thumbnail) {
      const ii = await json(action({ action: "query", prop: "imageinfo", iiprop: "extmetadata|url", titles: `File:${file}` }));
      const info = ii.query?.pages?.[0]?.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      Object.assign(summary.thumbnail, {
        file,
        artist: strip(meta.Artist?.value),
        license: strip(meta.LicenseShortName?.value),
        licenseUrl: strip(meta.LicenseUrl?.value),
        descriptionUrl: info?.descriptionurl,
      });
    } else if (!summary.thumbnail) {
      problems.push(`${requested}: no image`);
    }

    out[r.title] = { requested, summary, intro };
    console.log(`ok  ${requested} -> ${r.title} (${intro.length} paragraphs${file ? ", image" : ""})`);
  } catch (e) {
    problems.push(`${requested}: ${e.message}`);
    console.log(`ERR ${requested}: ${e.message}`);
  }
  await sleep(250);
}

await writeFile(new URL("../src/content/curated.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`\nWrote ${Object.keys(out).length} entries.`);
if (problems.length) console.log("Problems:\n" + problems.map((p) => "  - " + p).join("\n"));
