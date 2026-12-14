// axe-core accessibility run over every prerendered route, desktop (1280) and mobile (390), plus the
// states that are hidden by default (form validation errors, both forms, the chat dialog).
// Needs a built site being served: npm run build && npx vite preview --port 4173
// then: node scripts/axe-check.mjs   (BASE=http://localhost:4173, SHOTS=<dir> to save screenshots)
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { readdirSync, statSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const BASE = process.env.BASE || "http://localhost:4173";
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const axeSource = readFileSync(join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const dist = join(ROOT, "dist");
const routes = walk(dist)
  .filter((f) => f.endsWith(".html") && !f.endsWith("404.html"))
  .map((f) => "/" + relative(dist, f).replace(/index\.html$/, "").replace(/\.html$/, ""))
  .map((r) => (r.length > 1 ? r.replace(/\/$/, "") : r))
  .sort();

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];
const browser = await chromium.launch();
// Skip entrance animations so axe reads final colors, not a mid-fade frame (the CSS honors reduced motion).
const newPage = async (opts) => { const p = await browser.newPage(opts); await p.emulateMedia({ reducedMotion: "reduce" }); return p; };
let contrastViolations = 0, otherViolations = 0, contrastIncomplete = 0, runs = 0;
const other = new Map();

// axe cannot resolve white text over photos and gradients ("needs review"). Measure it instead:
// hide the text, screenshot the box it sits in, and take the single LIGHTEST pixel behind it.
// White text must reach 4.5:1 (3:1 if large) against that pixel, so every point behind the text passes.
const lumOf = (r, g, b) => [r, g, b].map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
let measured = 0, measuredFail = 0, measuredMin = 99;
async function measureOnPhoto(page, selector, label) {
  const el = page.locator(selector).first();
  const info = await el.evaluate((e) => {
    const cs = getComputedStyle(e);
    return { white: cs.color === "rgb(255, 255, 255)", size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight, 10) >= 700 };
  }).catch(() => null);
  if (!info?.white) return false;
  const box = await el.boundingBox();
  if (!box || box.width < 2 || box.height < 2) return false;
  // Obscured (a menu is open on top of it): the user cannot see it, so there is nothing to measure.
  const visible = await el.evaluate((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (e === t || e.contains(t)); });
  if (!visible) return true;
  await el.evaluate((e) => { e.dataset.cssPrev = e.getAttribute("style") || ""; e.style.setProperty("color", "transparent", "important"); e.style.setProperty("text-shadow", "none", "important"); });
  let buf;
  try {
    // Crop 3px inside the box: a button's own 1px edge is not "behind the text".
    const inset = Math.min(3, box.width / 4, box.height / 4);
    buf = await page.screenshot({ animations: "disabled", timeout: 8000, clip: { x: box.x + inset, y: box.y + inset, width: box.width - 2 * inset, height: box.height - 2 * inset } });
  } catch {
    buf = null; // could not capture (still moving, or off-screen): fall back to needs-review
  }
  await el.evaluate((e) => { e.setAttribute("style", e.dataset.cssPrev); delete e.dataset.cssPrev; });
  if (!buf) return false;
  const { data, info: im } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const lums = [];
  for (let i = 0; i < data.length; i += im.channels) lums.push(lumOf(data[i], data[i + 1], data[i + 2]));
  lums.sort((a, b) => a - b);
  const light = lums[lums.length - 1];
  const r = 1.05 / (light + 0.05);
  const large = info.size >= 24 || (info.size >= 18.66 && info.bold);
  const need = large ? 3 : 4.5;
  measured++;
  measuredMin = Math.min(measuredMin, r / need);
  if (r < need) { measuredFail++; contrastViolations++; console.log(`  CONTRAST (measured on photo) ${label}: ${selector.slice(0, 80)} white on the lightest pixel = ${r.toFixed(2)}:1, needs ${need}`); }
  return true;
}

async function runAxe(page, label) {
  await page.evaluate(axeSource);
  const r = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: "tag", values: tags } }), TAGS);
  runs++;
  const cv = r.violations.filter((v) => v.id === "color-contrast");
  const ov = r.violations.filter((v) => v.id !== "color-contrast");
  const ci = r.incomplete.filter((v) => v.id === "color-contrast");
  contrastViolations += cv.reduce((n, v) => n + v.nodes.length, 0);
  for (const v of ov) { otherViolations += v.nodes.length; other.set(v.id, [...(other.get(v.id) || []), `${label} (${v.nodes.length})`]); }
  for (const v of cv) for (const n of v.nodes) console.log(`  CONTRAST ${label}: ${n.target.join(" ")} :: ${n.any[0]?.message || ""}`);
  for (const v of ci) for (const n of v.nodes) {
    if (n.target.length === 1 && await measureOnPhoto(page, n.target[0], label)) continue;
    contrastIncomplete++;
    console.log(`  needs-review ${label}: ${n.target.join(" ")} :: ${(n.any[0]?.message || "").slice(0, 100)}`);
  }
}

for (const [vname, width] of [["desktop", 1280], ["mobile", 390]]) {
  for (const route of routes) {
    const page = await newPage({ viewport: { width, height: 900 } });
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await runAxe(page, `${vname} ${route}`);
    await page.close();
  }
  // Header states: home (transparent over the hero) and an inner page, menu/dropdown open
  for (const route of ["/", "/about/methods"]) {
    const hp = await newPage({ viewport: { width, height: 900 } });
    await hp.goto(BASE + route, { waitUntil: "networkidle" });
    if (width < 1024) {
      await hp.getByRole("button", { name: "Open menu" }).click();
      await runAxe(hp, `${vname} ${route} mobile menu open`);
      await hp.getByRole("button", { name: /^02\s*Services|Services/ }).first().click();
      await runAxe(hp, `${vname} ${route} mobile menu, submenu open`);
      if (SHOTS) await hp.screenshot({ path: `${SHOTS}/${vname}-${route === "/" ? "home" : "inner"}-menu-open.png` });
    } else {
      await hp.getByRole("button", { name: "Services" }).first().click();
      await runAxe(hp, `${vname} ${route} dropdown open`);
      if (SHOTS) await hp.screenshot({ path: `${SHOTS}/${vname}-${route === "/" ? "home" : "inner"}-dropdown-open.png` });
    }
    await hp.close();
  }
  // Hidden-by-default states
  const page = await newPage({ viewport: { width, height: 900 } });
  await page.route("**/formsubmit.co/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<p>ok</p>" }));
  await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
  for (const [btn, name] of [["Services for my child", "contact-form"], ["Careers at TEMPO ABA", "career-form"]]) {
    await page.getByRole("button", { name: btn }).click();
    await runAxe(page, `${vname} /contact ${name} (clean)`);
    await page.getByRole("button", { name: /submit/i }).first().click();
    await page.waitForSelector('[role="alert"]');
    await runAxe(page, `${vname} /contact ${name} (validation errors)`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${vname}-${name}-errors.png`, fullPage: true });
    await page.getByRole("button", { name: /Choose a different option/ }).click();
  }
  // Chat dialog: clean, validation errors
  await page.getByRole("button", { name: "Chat" }).click();
  await runAxe(page, `${vname} chat dialog (clean)`);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.waitForSelector("#chat-name-error");
  await runAxe(page, `${vname} chat dialog (validation errors)`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${vname}-chat-errors.png` });
  await page.fill("#chat-name", "Test"); await page.fill("#chat-email", "test@example.com"); await page.fill("#chat-msg", "Hello");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText("Thanks!").waitFor({ timeout: 5000 });
  await runAxe(page, `${vname} chat dialog (success)`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${vname}-chat-success.png` });
  await page.close();
}
await browser.close();
console.log(`\n${runs} axe runs (${routes.length} routes x 2 widths + header, form and chat states). Rules: ${TAGS.join(", ")}`);
console.log(`color-contrast violations: ${contrastViolations}   needs-review (not measurable): ${contrastIncomplete}`);
console.log(`white text on photos/gradients measured by pixel sampling: ${measured} elements, ${measuredFail} failing, tightest margin ${(measuredMin * 100).toFixed(0)}% of the required ratio`);
console.log(`other violations: ${otherViolations}`);
for (const [id, where] of other) console.log(`  ${id}: ${where.slice(0, 4).join("; ")}${where.length > 4 ? ` ... +${where.length - 4} more` : ""}`);
process.exit(contrastViolations ? 1 : 0);
