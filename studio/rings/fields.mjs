/**
 * Turns the logo and the service icons into distance fields: for every point, how far it is from the shape.
 * The site draws growth rings from these. Run it again only if a shape changes:
 *   node studio/rings/fields.mjs      (needs Playwright's Chromium)
 *
 * Output: public/rings/fields.gz, left then right half of each shape, SIZE / 2 x SIZE signed bytes, delta-coded across then down.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = join(import.meta.dirname, "../..");
const SIZE = 192; // samples per side
const REACH = 1.6; // the field covers -REACH..REACH, where 1 is half the shape's width
const STEP = 1024; // distance 1 = 1024 steps

const mark = readFileSync(join(ROOT, "lib/mark.ts"), "utf8");
const path = (name) => mark.match(new RegExp(`export const ${name} =\\s*"([^"]+)"`))[1];
const line = (d, w = 6) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const solid = (d, w = 7) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linejoin="round" fill="#fff"/>`;
const PAD = "M28 26h40a22 22 0 0 1 21.6 26l-2.6 14a11.5 11.5 0 0 1-20.4 5L60 64H36l-6.6 7A11.5 11.5 0 0 1 9 66L6.4 52A22 22 0 0 1 28 26z";

// White is the shape. Each half is its own drawing, mirrored across the seam, so only half of it is stored
// and every ring meets the seam square.
const L = 'stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none"';
const PAGE = '<rect x="4.5" y="12.500" width="87" height="71" rx="15" fill="#fff"/>';
const PHONE = '<rect x="18.500" y="2.500" width="59" height="91" rx="15" fill="#fff"/>';
const BULB = "M48 8a30 30 0 0 1 18 54c-3 2.500-4 5-4 9H34c0-4-1-6.500-4-9A30 30 0 0 1 48 8z";
const SHAPES = {
  mark: [`<path d="${path("RINGS")}" fill="#fff"/><path d="M-6 -83.8h7v20h-7zM-6 63.8h7v20h-7zM-6 -53.6h7v20h-7zM-6 33.6h7v20h-7z" fill="#fff"/>`, `<path d="${path("LEAF")}" fill="#fff"/><rect x="-1" y="-83.700" width="9" height="167.400" fill="#fff"/>`],
  software: [`<path d="M34 24 12 48l22 24" ${L}/>`, solid("M58 20h10l24 28-24 28H58l18-28z", 4)],
  erp: [
    `<path d="M48 8.500 12 26.500 48 44.500M12 46l36 18M12 65l36 18" ${L}/>`,
    solid("M48 11 86 25.5 48 44.5zM48 55.5 86 36.5V48L48 67zM48 76.5 86 57.5V69L48 88z", 3),
  ],
  websites: [`<rect x="8" y="16" width="80" height="64" rx="12" ${L}/><path d="M8 36H88" ${L}/>`, `${PAGE}${line("M56 36h32M58 52h18M58 65h11")}<circle cx="76" cy="26" r="3.5"/>`],
  mobile: [`<rect x="22" y="6" width="52" height="84" rx="12" ${L}/><path d="M37 75h11" ${L}/>`, `${PHONE}${line("M56 22h9M56 35h9M56 48h5")}`],
  games: [`<path d="${PAD}" ${L}/><path d="M27 38v16M19 46h16" ${L}/>`, `${solid(PAD)}<circle cx="66" cy="52" r="4.500"/><circle cx="75" cy="41" r="4.500"/>`],
  solve: [`<path d="${BULB}" ${L}/><path d="M38 84h20" ${L}/>`, `${solid(BULB)}<path d="M38 84h20" stroke="#fff" stroke-width="7"/>${line("M58 26a14 14 0 0 1 6 10")}`],
};

const measure = async ({ body, box, left, size, reach, step }) => {
  const N = size * 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="${box[0]} ${box[0]} ${box[1]} ${box[1]}">${body}</svg>`;
  const img = new Image();
  img.src = "data:image/svg+xml," + encodeURIComponent(svg);
  await img.decode();
  const c = new OffscreenCanvas(N, N).getContext("2d");
  c.fillStyle = "#000";
  c.fillRect(0, 0, N, N);
  c.drawImage(img, 0, 0);
  // Mirror the wanted half onto the other.
  const half = await createImageBitmap(c.canvas, left ? 0 : N / 2, 0, N / 2, N);
  c.setTransform(-1, 0, 0, 1, N, 0);
  c.drawImage(half, left ? 0 : N / 2, 0);
  const px = c.getImageData(0, 0, N, N).data;
  const FAR = 1e12;
  const transform = (seed) => {
    const g = Float64Array.from(seed);
    const run = (offset, stride) => {
      const f = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
      for (let i = 0; i < N; i++) f[i] = g[offset + i * stride];
      let k = 0;
      z[0] = -FAR;
      z[1] = FAR;
      for (let q = 1; q < N; q++) {
        let s;
        do {
          const r = v[k];
          s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
        } while (s <= z[k] && --k > -1);
        v[++k] = q;
        z[k] = s;
        z[k + 1] = FAR;
      }
      k = 0;
      for (let q = 0; q < N; q++) {
        while (z[k + 1] < q) k++;
        g[offset + q * stride] = f[v[k]] + (q - v[k]) ** 2;
      }
    };
    for (let x = 0; x < N; x++) run(x, N);
    for (let y = 0; y < N; y++) run(y * N, 1);
    return g;
  };
  const a = Float64Array.from({ length: N * N }, (_, i) => px[i * 4] / 255);
  const out = transform(a.map((v) => (v >= 1 ? 0 : v <= 0 ? FAR : Math.max(0, 0.5 - v) ** 2)));
  const inn = transform(a.map((v) => (v <= 0 ? 0 : v >= 1 ? FAR : Math.max(0, v - 0.5) ** 2)));
  const field = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const n = (y * 4 + j) * N + x * 4 + i;
        sum += Math.sqrt(out[n]) - Math.sqrt(inn[n]);
      }
      field.push(Math.round((((sum / 16) * 2 * reach) / N) * step));
    }
  return field;
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const all = [];
  const W = SIZE / 2;
  for (const [name, halves] of Object.entries(SHAPES))
    for (const [i, body] of halves.entries()) {
      const box = name === "mark" ? [-84 * REACH, 168 * REACH] : [48 - 48 * REACH, 96 * REACH];
      const f = await page.evaluate(measure, { body, box, left: !i, size: SIZE, reach: REACH, step: STEP });
      // From the seam outwards: column 0 touches it.
      const at = (x, y) => (x < 0 || y < 0 ? 0 : f[y * SIZE + W + x]);
      let max = 0;
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < W; x++) {
          const d = at(x, y) - at(x - 1, y) - at(x, y - 1) + at(x - 1, y - 1);
          // The first row and column hold larger steps, so each value is two bytes there.
          if (x && y) {
            max = Math.max(max, Math.abs(d));
            all.push(d & 255);
          } else all.push(d & 255, (d >> 8) & 255);
        }
      if (max > 127) throw new Error(`${name}: step ${max} does not fit in a byte`);
    }
  const file = gzipSync(Buffer.from(all), { level: 9 });
  writeFileSync(join(ROOT, "public/rings/fields.gz"), file);
  console.log(Object.keys(SHAPES).join(" "), file.length, "bytes");
  await browser.close();
})();
