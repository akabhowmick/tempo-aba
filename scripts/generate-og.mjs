// Regenerates public/og-image.jpg (1200x630 social share image) in the brand palette.
// Run: node scripts/generate-og.mjs
//
// Warm-ivory background, deep-sage site name and location line, dark-gray tagline. Colors are read
// from src/tokens.css, so this file has none. The tree logo comes from
// src/assets/siteImages/logowithname.jpeg with its white background keyed out; the logo itself is untouched.
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const tokens = {};
for (const m of readFileSync(join(ROOT, "src/tokens.css"), "utf8").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
const color = (name) => {
  const v = tokens[name];
  const alias = v?.match(/^var\((--[\w-]+)\)$/);
  return alias ? color(alias[1]) : v;
};
const BG = color("--color-warm-ivory");
const TITLE = color("--color-deep-sage");
const TEXT = color("--color-dark-gray");

const W = 1200, H = 630;
const LOGO_H = 470; // logo height; placed on the right

// Key the white background out, flooding in from the edges so white inside the art survives.
async function keyedLogo() {
  const { data, info } = await sharp(join(ROOT, "src/assets/siteImages/logowithname.jpeg")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const px = (x, y) => (y * width + x) * 4;
  const whiteness = (i) => Math.min(data[i], data[i + 1], data[i + 2]);
  const outside = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const k = y * width + x;
    if (outside[k] || whiteness(px(x, y)) < 215) return;
    outside[k] = 1;
    stack.push(x, y);
  };
  for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
  for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  let x0 = width, y0 = height, x1 = 0, y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = px(x, y);
      if (outside[y * width + x]) {
        const a = Math.max(0, Math.min(1, 1 - (whiteness(i) - 215) / 40));
        for (let c = 0; c < 3 && a > 0; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - 255 * (1 - a)) / a)));
        data[i + 3] = Math.round(a * 255);
      }
      if (data[i + 3] > 20) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    }
  }
  return sharp(data, { raw: { width, height, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize({ height: LOGO_H })
    .png()
    .toBuffer();
}

const FONT = "Verdana, 'DejaVu Sans', 'Helvetica Neue', Arial, sans-serif";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <g font-family="${FONT}">
    <text x="80" y="268" font-size="92" font-weight="700" fill="${TITLE}">TEMPO ABA</text>
    <text x="80" y="352" font-size="26" fill="${TEXT}">Where we celebrate everyone's unique rhythm.</text>
    <text x="80" y="420" font-size="26" font-weight="700" fill="${TITLE}">Personalized ABA therapy in New York</text>
  </g>
</svg>`;

const logo = await keyedLogo();
const meta = await sharp(logo).metadata();
await sharp(Buffer.from(svg))
  .composite([{ input: logo, left: W - 50 - meta.width, top: Math.round((H - meta.height) / 2) }])
  .jpeg({ quality: 90 })
  .toFile(join(ROOT, "public/og-image.jpg"));
console.log(`wrote public/og-image.jpg (${W}x${H}) bg ${BG}, title ${TITLE}, text ${TEXT}`);
