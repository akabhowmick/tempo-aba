// npm run qa:screenshots  ->  /qa-screenshots/<route>/<width>.jpg for every route at 360, 768, 1440, the mobile
// menu open at 360, and one contact sheet (qa-screenshots/contact-sheet.html and .pdf) for review.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { ROOT, routesFromDist, NOT_FOUND_URL } from "./config.mjs";
import { startServer } from "./server.mjs";
import { scrollThrough, settle } from "./lib.mjs";

const OUT = path.join(ROOT, "qa-screenshots");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const routes = [...routesFromDist(), NOT_FOUND_URL];
const widths = [360, 768, 1440];
const { server, url } = await startServer({});
const browser = await chromium.launch();
const slug = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "_"));
const shots = {};
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 800 : w < 1024 ? 1000 : 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const route of routes) {
    await page.goto(url + route, { waitUntil: "load" }); await settle(page); await scrollThrough(page); await page.waitForTimeout(150);
    const png = await page.screenshot({ fullPage: true, animations: "disabled" });
    const rel = `${slug(route)}/${w}.jpg`;
    fs.mkdirSync(path.join(OUT, slug(route)), { recursive: true });
    await sharp(png).jpeg({ quality: 72 }).toFile(path.join(OUT, rel));
    (shots[route] ||= {})[w] = rel;
    if (w === 360) {
      const burger = page.locator("#menu");
      if (await burger.isVisible()) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await burger.click(); await page.waitForTimeout(200);
        const rel2 = `${slug(route)}/360-menu-open.jpg`;
        await sharp(await page.screenshot({ animations: "disabled" })).jpeg({ quality: 72 }).toFile(path.join(OUT, rel2));
        shots[route]["menu open"] = rel2;
      }
    }
  }
  await ctx.close();
}
const cols = ["360", "360 menu open", "768", "1440"].map((c) => c.replace(" menu open", ""));
const keyFor = { "360": 360, "360 menu open": "menu open", "768": 768, "1440": 1440 };
const html = `<!doctype html><meta charset="utf-8"><title>tempo-aba QA contact sheet</title>
<style>body{font:13px system-ui;margin:16px;color:#26302D} h1{font-size:18px} section{break-inside:avoid;margin:0 0 22px;border-top:2px solid #26302D;padding-top:6px}
h2{font-size:14px;margin:0 0 6px} .row{display:grid;grid-template-columns:1fr 1fr 1.8fr 3fr;gap:10px;align-items:start} figure{margin:0} figcaption{font-size:11px;color:#555}
img{width:100%;height:520px;object-fit:cover;object-position:top;border:1px solid #ccc;display:block} @page{size:A3 landscape;margin:10mm}</style>
<h1>tempo-aba contact sheet: ${routes.length} pages at 360, 768 and 1440 (top 520px of each; full pages are the JPEGs next to this file)</h1>
${routes.map((r) => `<section><h2>${r}</h2><div class="row">${["360", "menu open", "768", "1440"].map((k) => { const f = shots[r]?.[k === "360" || k === "768" || k === "1440" ? Number(k) : k]; return f ? `<figure><a href="${f}"><img src="${f}" alt=""></a><figcaption>${k === "menu open" ? "360, menu open" : k + "px"}</figcaption></figure>` : "<div></div>"; }).join("")}</div></section>`).join("\n")}`;
void cols; void keyFor;
fs.writeFileSync(path.join(OUT, "contact-sheet.html"), html);
const pg = await browser.newPage();
await pg.goto("file://" + path.join(OUT, "contact-sheet.html"));
await pg.pdf({ path: path.join(OUT, "contact-sheet.pdf"), format: "A3", landscape: true, printBackground: true });
await browser.close(); server.close();
const size = (f) => (fs.statSync(path.join(OUT, f)).size / 1048576).toFixed(1) + " MB";
console.log(`${routes.length} routes x ${widths.length} widths (+ menu open at 360) -> ${OUT}\ncontact-sheet.pdf ${size("contact-sheet.pdf")}`);
