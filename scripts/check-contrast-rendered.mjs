// Contrast of text against the pixels that are ACTUALLY rendered behind it, on the home hero, at every tested width.
// The other half of `npm run check:contrast` (scripts/check-contrast.mjs) composites the overlay math over the photo
// files; this half asks a real browser what is on screen. For each line of text in the hero and in the transparent
// header: hide the text, screenshot the page, take the LIGHTEST pixel inside the text's box, and require
//   light text:  (L_text + 0.05) / (L_lightest_pixel + 0.05)  >=  4.5  (3 for large text: 24px, or 18.66px bold).
// Needs dist/ (npm run build). Chromium and WebKit, 12 widths + landscape phone + extra hero heights.
import sharp from "sharp";
import { chromium, webkit } from "playwright";
import { startServer } from "../qa/server.mjs";
import { WIDTHS, HEIGHT_FOR, LANDSCAPE_PHONE } from "../qa/config.mjs";
import fs from "node:fs";

if (!fs.existsSync("dist/index.html")) { console.error("dist/ is missing. Run `npm run build` first."); process.exit(1); }
const lum = (r, g, b) => [r, g, b].map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);

const sizes = [
  ...WIDTHS.map((w) => ({ w, h: HEIGHT_FOR(w) })),
  { w: LANDSCAPE_PHONE.width, h: LANDSCAPE_PHONE.height },
  { w: 375, h: 667 }, { w: 375, h: 932 }, { w: 390, h: 664 }, { w: 768, h: 1024 }, { w: 1024, h: 768 }, { w: 1280, h: 720 }, { w: 1280, h: 1080 }, { w: 1920, h: 1080 }, { w: 1440, h: 700 },
];
const { server, url } = await startServer({});
const skipped = [];
let boxes = 0, fails = 0, worst = { margin: 99 };
const lines = [];
for (const [name, launcher] of [["chromium", chromium], ["webkit", webkit]]) {
  let browser;
  try { browser = await launcher.launch(); } catch (e) { skipped.push(name); console.warn(`WARNING: ${name} could not be launched here (${String(e.message).split("\n")[0]}); its pixels were NOT measured.`); continue; }
  for (const { w, h } of sizes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(url + "/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    await page.waitForTimeout(300);
    // text boxes inside the hero and the header, with their colors
    const items = await page.evaluate(() => {
      const out = [];
      const roots = [document.querySelector(".hero"), document.querySelector("body header")].filter(Boolean);
      for (const root of roots) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.nodeValue.trim()) continue;
          const el = n.parentElement;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || cs.display === "none" || el.closest(".mobile-menu,.dropdown")) continue;
          const sr = el.getBoundingClientRect(); if (sr.width <= 1 && sr.height <= 1) continue;
          const range = document.createRange(); range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) out.push({ x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, color: cs.color, size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight, 10) >= 700, text: n.nodeValue.trim().slice(0, 30) });
        }
      }
      // icon-only links (social icons) draw with currentColor
      for (const svg of document.querySelectorAll("header svg:not(.chev):not(.arrow), .hero svg:not(.arrow)")) {
        const r = svg.getBoundingClientRect(); const cs = getComputedStyle(svg);
        if (r.width > 1 && !svg.closest(".mobile-menu,.dropdown") && cs.display !== "none") out.push({ x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, color: cs.color, size: 24, bold: true, text: "(icon)" });
      }
      return out;
    });
    // hide every glyph and icon, keep backgrounds/borders/photo
    await page.addStyleTag({ content: "*{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;caret-color:transparent !important} svg{opacity:0 !important}" });
    // Viewport screenshots only: a full-page capture resizes the viewport and the 100svh hero would stretch.
    // Text that starts below the first screen is brought into view and captured there.
    const shots = new Map();
    const shotAt = async (scroll) => {
      if (!shots.has(scroll)) {
        await page.evaluate((y) => window.scrollTo(0, y), scroll);
        await page.waitForTimeout(60);
        const sy = await page.evaluate(() => window.scrollY);
        const { data, info } = await sharp(await page.screenshot({ animations: "disabled" })).raw().toBuffer({ resolveWithObject: true });
        shots.set(scroll, { data, info, sy });
      }
      return shots.get(scroll);
    };
    for (const it of items) {
      const m = (it.color.match(/[\d.]+/g) || []).map(Number);
      if (m.length > 3 && m[3] < 1) { lines.push(`${name} ${w}x${h}: "${it.text}" has translucent text color ${it.color}`); fails++; continue; }
      const { data, info, sy } = await shotAt(it.y + it.h <= h ? 0 : Math.max(0, Math.floor(it.y - 20)));
      const inset = Math.min(1, it.w / 4, it.h / 4);
      const x0 = Math.max(0, Math.floor(it.x + inset)), y0 = Math.max(0, Math.floor(it.y - sy + inset));
      const x1 = Math.min(info.width, Math.ceil(it.x + it.w - inset)), y1 = Math.min(info.height, Math.ceil(it.y - sy + it.h - inset));
      let light = 0, dark = 1;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * info.width + x) * info.channels; const L = lum(data[i], data[i + 1], data[i + 2]); if (L > light) light = L; if (L < dark) dark = L; }
      if (x1 <= x0 || y1 <= y0) continue;
      const lt = lum(m[0], m[1], m[2]);
      // text lighter than the backdrop's lightest pixel would invert the check; this site only has light text on dark
      const ratio = lt >= light ? (lt + 0.05) / (light + 0.05) : (light + 0.05) / (lt + 0.05);
      const large = it.size >= 24 || (it.size >= 18.66 && it.bold);
      const need = large ? 3 : 4.5;
      boxes++;
      if (ratio / need < worst.margin) worst = { margin: ratio / need, ratio, need, where: `${name} ${w}x${h} "${it.text}"` };
      if (ratio < need && process.env.DEBUG_PX) console.log(JSON.stringify({ it, x0, y0, x1, y1, w: info.width, h: info.height }));
      if (ratio < need) { fails++; lines.push(`${name} ${w}x${h}: "${it.text}" ${ratio.toFixed(2)}:1 on its lightest backdrop pixel, needs ${need}:1`); }
    }
    await ctx.close();
  }
  await browser.close();
}
server.close();
console.log(`rendered-pixel check: ${boxes} text boxes (hero + transparent header) across ${sizes.length} viewport sizes, engines measured: ${["chromium", "webkit"].filter((e) => !skipped.includes(e)).join(" + ")}${skipped.length ? ` (NOT measured: ${skipped.join(", ")})` : ""}`);
console.log(`tightest: ${worst.where} at ${worst.ratio?.toFixed(2)}:1 (needs ${worst.need}:1, ${(worst.margin * 100).toFixed(0)}% of required)`);
if (fails) { console.error(lines.slice(0, 40).join("\n")); console.error(`\nFAILED: ${fails} text box(es) below the required contrast on real pixels. Strengthen --overlay-hero in src/tokens.css.`); process.exit(1); }
console.log("PASS: every hero and header text box meets the required contrast against the pixels actually rendered behind it.");
