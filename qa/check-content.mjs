// npm run check:content
// Crawls the live production site and the local build, route by route, and fails on any difference in
// visible text or image alt text that is not listed in qa/content-allowlist.json.
// The allowlist starts empty. An entry may only be added when the PR conversation has approved that exact change.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startServer } from "./server.mjs";
import { EXTRACT } from "./extract-text.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROD = process.env.PROD_URL || "https://tempoaba.com";
const argv = new Set(process.argv.slice(2));
// qa/content-allowlist.json holds only differences the PR conversation has approved (it starts empty).
// qa/content-allowlist.proposed.json lists differences waiting for approval; it is read only with --with-proposed.
const readList = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const mergeLists = (a, b) => {
  const out = { global: { ...(a.global || {}) }, routes: { ...(a.routes || {}) } };
  for (const [k, v] of Object.entries(b.global || {})) out.global[k] = [...(out.global[k] || []), ...v];
  for (const [r, o] of Object.entries(b.routes || {})) { out.routes[r] = { ...(out.routes[r] || {}) }; for (const [k, v] of Object.entries(o)) out.routes[r][k] = [...(out.routes[r][k] || []), ...v]; }
  return out;
};
let allow = readList("qa/content-allowlist.json");
if (argv.has("--with-proposed")) allow = mergeLists(allow, readList("qa/content-allowlist.proposed.json"));
const printProposal = argv.has("--print-proposal");
const proposal = { routes: {} };

const sitemap = fs.readFileSync(path.join(ROOT, "dist/sitemap.xml"), "utf8");
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

const show = (list) => { const m = new Map(); for (const w of list) m.set(w, (m.get(w) || 0) + 1); return [...m].map(([w, n]) => (n > 1 ? `${w}×${n}` : w)).join(" "); };
const count = (arr) => arr.reduce((m, w) => (m.set(w, (m.get(w) || 0) + 1), m), new Map());
const diff = (a, b) => { // a = production, b = build; returns {removed, added} multisets
  const A = count(a), B = count(b), removed = [], added = [];
  for (const [w, n] of A) for (let i = 0; i < n - (B.get(w) || 0); i++) removed.push(w);
  for (const [w, n] of B) for (let i = 0; i < n - (A.get(w) || 0); i++) added.push(w);
  return { removed, added };
};
const minus = (list, allowed = []) => { const left = [...list]; for (const w of allowed) { const i = left.indexOf(w); if (i >= 0) left.splice(i, 1); } return left; };

const { server, url } = await startServer({ applyHeaders: false });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const scrollThrough = (page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
const grab = async (base, route) => {
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  await scrollThrough(page);
  await page.waitForTimeout(400);
  const r = await page.evaluate(EXTRACT);
  // The production FAQ is a single-open MUI accordion that mounts an answer only while open: open each in turn
  // and add what each one reveals to the closed-state text.
  const closed = [...r.words];
  const heads = await page.$$(".MuiAccordionSummary-root");
  for (const h of heads) {
    await h.click(); await page.waitForTimeout(450);
    const open = await page.evaluate(EXTRACT);
    const extra = diff(closed, open.words).added; // words present now that were not there with everything closed
    r.words.push(...extra);
  }
  await page.close();
  return r;
};

let failures = 0, srNotes = [];
const lines = [];
for (const route of routes) {
  const [prod, local] = [await grab(PROD, route), await grab(url, route)];
  const g = allow.global || {}, a = (allow.routes || {})[route] || {};
  const text = diff(prod.words, local.words);
  const alt = diff(prod.alts, local.alts);
  const rem = minus(text.removed, [...(g.removed || []), ...(a.removed || [])]);
  const add = minus(text.added, [...(g.added || []), ...(a.added || [])]);
  const altRem = minus(alt.removed, [...(g.altRemoved || []), ...(a.altRemoved || [])]);
  const altAdd = minus(alt.added, [...(g.altAdded || []), ...(a.altAdded || [])]);
  proposal.routes[route] = { removed: rem, added: add, altRemoved: altRem, altAdded: altAdd };
  const bad = rem.length + add.length + altRem.length + altAdd.length;
  if (bad) {
    failures += bad;
    lines.push(`✗ ${route}`);
    if (rem.length) lines.push(`    text only on production: ${show(rem)}`);
    if (add.length) lines.push(`    text only in build:      ${show(add)}`);
    if (altRem.length) lines.push(`    alt only on production:  ${JSON.stringify(altRem)}`);
    if (altAdd.length) lines.push(`    alt only in build:       ${JSON.stringify(altAdd)}`);
  } else lines.push(`✓ ${route}  (${local.words.length} words, ${local.alts.length} images)`);
  if (local.sr.length) srNotes.push(`${route}: ${JSON.stringify(local.sr.join(" "))}`);
}
console.log(lines.join("\n"));
if (srNotes.length && argv.has("--sr")) console.log("\nScreen-reader-only text in the build (not visible; informational):\n  " + srNotes.join("\n  "));
await browser.close();
server.close();
if (printProposal) fs.writeFileSync(path.join(ROOT, "qa/.proposal.json"), JSON.stringify(proposal, null, 1));
if (failures) { console.error(`\ncheck:content FAILED: ${failures} differing word(s)/alt(s) across ${routes.length} routes. Fix them or get the change approved and add it to qa/content-allowlist.json.`); process.exit(1); }
console.log(argv.has("--with-proposed") ? `\ncheck:content --with-proposed: identical to ${PROD} only after applying the PROPOSED (unapproved) allowlist. Not a pass.` : `\ncheck:content passed: ${routes.length} routes, visible text and image alt identical to ${PROD}.`);
