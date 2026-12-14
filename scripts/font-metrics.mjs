// Computes the numbers for the metric-matched fallback faces in src/tokens.css.
//   node scripts/font-metrics.mjs
// For each web font it (1) reads ascent/descent/lineGap/unitsPerEm from the woff2 (hhea table), and
// (2) measures a block of English text in the web font and in the local fallback to get size-adjust.
// Then ascent-override = ascent / unitsPerEm / size-adjust, and likewise for descent and line-gap.
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TAGS = ["cmap","head","hhea","hmtx","maxp","name","OS/2","post","cvt ","fpgm","glyf","loca","prep","CFF ","VORG","EBDT","EBLC","gasp","hdmx","kern","LTSH","PCLT","VDMX","vhea","vmtx","BASE","GDEF","GPOS","GSUB","EBSC","JSTF","MATH","CBDT","CBLC","COLR","CPAL","SVG ","sbix","acnt","avar","bdat","bloc","bsln","cvar","fdsc","feat","fmtx","fvar","gvar","hsty","just","lcar","mort","morx","opbd","prop","trak","Zapf","Silf","Glat","Gloc","Feat","Sill"];

function woff2Tables(file) {
  const buf = fs.readFileSync(file);
  const numTables = buf.readUInt16BE(12);
  let p = 48;
  const base128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const b = buf[p++]; v = (v << 7) | (b & 0x7f); if (!(b & 0x80)) break; } return v >>> 0; };
  const dir = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[p++];
    let tag = flags & 0x3f;
    tag = tag === 63 ? buf.toString("latin1", p, (p += 4)) : TAGS[tag];
    const ver = flags >> 6;
    const orig = base128();
    const transformed = (tag === "glyf" || tag === "loca") ? ver === 0 : ver !== 0;
    const len = transformed ? base128() : orig;
    dir.push({ tag, len });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(p, p + buf.readUInt32BE(20)));
  let off = 0; const out = {};
  for (const t of dir) { out[t.tag] = data.subarray(off, off + t.len); off += t.len; }
  return out;
}
function vertical(file) {
  const t = woff2Tables(file);
  const upm = t.head.readUInt16BE(18);
  const hhea = t.hhea;
  return { upm, ascent: hhea.readInt16BE(4), descent: -hhea.readInt16BE(6), lineGap: hhea.readInt16BE(8) };
}

const fonts = [
  { name: "Cormorant Garamond", file: "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2", fallback: "Times New Roman", weight: 400 },
  { name: "Pretendard Variable", file: "node_modules/@fontsource-variable/pretendard/files/pretendard-91-wght-normal.woff2", fallback: "Arial", weight: 400 },
];
const TEXT = "Applied behavior analysis is a scientific approach to understanding and improving behavior. We celebrate everyone's unique rhythm, building skills at home, at school and in the community.";
const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of fonts) {
  const abs = path.join(ROOT, f.file);
  const html = `<style>@font-face{font-family:W;src:url(${pathToFileURL(abs).href}) format('woff2');font-weight:1 999}
    span{font-size:200px;white-space:nowrap;position:absolute;font-weight:${f.weight}}</style>
    <span id=a style="font-family:W">${TEXT}</span><span id=b style="font-family:'${f.fallback}'">${TEXT}</span>`;
  const tmp = path.join(ROOT, "qa/.cache"); fs.mkdirSync(tmp, { recursive: true });
  const fp = path.join(tmp, "m.html"); fs.writeFileSync(fp, html);
  await page.goto(pathToFileURL(fp).href); await page.evaluate(() => document.fonts.ready);
  const [wa, wb] = await page.evaluate(() => [a.getBoundingClientRect().width, b.getBoundingClientRect().width]);
  const v = vertical(abs);
  const size = wa / wb;
  const pct = (x) => `${((x / v.upm / size) * 100).toFixed(2)}%`;
  console.log(`${f.name} -> local("${f.fallback}")\n  size-adjust: ${(size * 100).toFixed(2)}%  ascent-override: ${pct(v.ascent)}  descent-override: ${pct(v.descent)}  line-gap-override: ${pct(v.lineGap)}   (upm ${v.upm}, hhea ${v.ascent}/${v.descent}/${v.lineGap})`);
}
await browser.close();
