/**
 * Stills cut from the live rings: for browsers that can't draw them, and for the share picture.
 *   node studio/rings/stills.mjs      (needs Playwright's Chromium; run fields.mjs first)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { join } from "node:path";
import ts from "typescript";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = join(import.meta.dirname, "../..");
const STILLS = ["mark-sapwood", "mark-lichen", "software-acorn", "erp-sapwood", "websites-catkin", "mobile-lichen", "games-canopy", "solve-sapwood"];

const js = (file) =>
  ts.transpileModule(readFileSync(join(ROOT, "lib", file), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
    .replace("process.env.NODE_ENV", '"development"');
const mark = readFileSync(join(ROOT, "lib/mark.ts"), "utf8");
const font = (await (await import("node:fs/promises")).readdir(join(ROOT, "studio/rings"))).find((f) => f.endsWith(".woff2"));
const server = createServer((request, response) => {
  const path = request.url.slice(1);
  if (path.endsWith(".js")) response.setHeader("content-type", "text/javascript").end(js(path.replace(".js", ".ts")));
  else if (path === "rings/fields.gz") response.end(readFileSync(join(ROOT, "public/rings/fields.gz")));
  else if (font && path === font) response.end(readFileSync(join(ROOT, "studio/rings", font)));
  else response.setHeader("content-type", "text/html").end("<!doctype html><body style='margin:0'></body>");
}).listen(4512);

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto("http://localhost:4512/");
await page.evaluate(async () => {
  const [{ createRings, loadFields }, { LOOKS }] = await Promise.all([import("/rings.js"), import("/looks.js")]);
  const fields = await loadFields();
  window.still = async (shape, look, w, h, at, type, dpr = 2) => {
    const canvas = document.createElement("canvas");
    const r = createRings(canvas, fields);
    r.resize(w, h, dpr);
    const l = LOOKS[look];
    r.draw({ from: shape, to: shape, a: l, b: l, turn: 0, reach: 1.36, flood: -9, floodColor: l.core, knotX: 0, knotY: 0, knot: 0, gap: at.size * 0.055, time: 2, quiet: [-9e4, -9e4, -8e4, -8e4], ...at });
    return canvas.toDataURL(type, 0.9);
  };
});
const save = (file, url) => writeFileSync(join(ROOT, file), Buffer.from(url.split(",")[1], "base64"));
for (const name of STILLS) {
  const [shape, look] = name.split("-");
  save(`public/rings/${name}.webp`, await page.evaluate(([s, l]) => window.still(s, l, 600, 600, { x: 300, y: 300, size: 120 }, "image/webp"), [shape, look]));
}

// The picture shown when someone shares a link.
const d = (name) => mark.match(new RegExp(`export const ${name} =\\s*"([^"]+)"`))[1];
const back = await page.evaluate(() => window.still("mark", "sapwood", 1200, 630, { x: 822, y: 315, size: 150, reach: 99, quiet: [60, 230, 600, 560] }, "image/png", 1));
await page.setContent(`<style>${font ? `@font-face{font-family:S;src:url(/${font});font-weight:100 800}` : ""}
body{margin:0;width:1200px;height:630px;background:url(${back});color:#0e2a22;position:relative;font:600 74px/1 S,sans-serif;letter-spacing:-.05em}
svg{position:absolute;left:60px;top:54px;height:62px;fill:#0e2a22} p{position:absolute;left:60px;bottom:56px;margin:0}</style>
<svg viewBox="-84 -84 ${120 + 584 + 84} 168"><path d="${d("RINGS")}" fill="#e58a4c"/><path d="${d("LEAF")}"/><g transform="translate(120 46)"><path d="${d("WORD")}"/></g></svg><p>Solid software.<br>Room to grow.</p>`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: join(ROOT, "app/opengraph-image.png") });
await browser.close();
server.close();
