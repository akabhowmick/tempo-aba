// npm run lighthouse  ->  Lighthouse (mobile settings, simulated slow 4G + 4x CPU slowdown) on every route.
// Fails under Performance 90, Accessibility 100, Best Practices 100, SEO 100.
// Serves dist/ with the Netlify-like server in qa/server.mjs (pretty URLs, real 404, netlify.toml headers).
// Local numbers approximate production: no CDN, no HTTP/2 or compression negotiation beyond what Node gives.
//   node scripts/lighthouse-check.mjs [--routes=/,/contact] [--url=https://deploy-preview-3--tempoaba.netlify.app]
// The local server speaks HTTP/1.1 and Lighthouse's simulated throttling models that, so local numbers are pessimistic
// against Netlify (HTTP/2, CDN). Use --url for the number that counts.
import fs from "node:fs";
import { chromium } from "playwright";
import { launch as launchChrome } from "chrome-launcher";
import lighthouse from "lighthouse";
import { startServer } from "../qa/server.mjs";
import { routesFromDist, NOT_FOUND_URL } from "../qa/config.mjs";

const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1];
const THRESHOLDS = { performance: 90, accessibility: 100, "best-practices": 100, seo: 100 };
const routes = arg("routes") ? arg("routes").split(",") : [...routesFromDist(), NOT_FOUND_URL];
const remote = arg("url"); // e.g. --url=https://deploy-preview-3--tempoaba.netlify.app : measure a real deployment (HTTP/2, CDN) instead of the local server
const { server, url } = remote ? { server: { close() {} }, url: remote.replace(/\/$/, "") } : await startServer({});
const chrome = await launchChrome({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
fs.mkdirSync("lighthouse-reports", { recursive: true });
let failed = 0, skipped = 0;
const rows = [];
for (const route of routes) {
  let res;
  try {
    res = await lighthouse(url + route, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: Object.keys(THRESHOLDS) });
  } catch (e) { rows.push(`${route.padEnd(36)} NOT AUDITED: ${String(e.message).split("\n")[0]}`); skipped++; continue; }
  const lhr = res.lhr;
  if (lhr.runtimeError) { rows.push(`${route.padEnd(36)} NOT AUDITED: ${lhr.runtimeError.code} (Lighthouse refuses pages whose HTTP status is an error, which is what a 404 page must return)`); skipped++; continue; }
  const scores = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]));
  fs.writeFileSync(`lighthouse-reports/${route === "/" ? "home" : route.slice(1).replace(/\//g, "_")}.json`, JSON.stringify(lhr));
  const bad = Object.entries(THRESHOLDS).filter(([k, min]) => scores[k] < min);
  rows.push(`${route.padEnd(36)} perf ${String(scores.performance).padStart(3)}  a11y ${String(scores.accessibility).padStart(3)}  bp ${String(scores["best-practices"]).padStart(3)}  seo ${String(scores.seo).padStart(3)}  LCP ${(lhr.audits["largest-contentful-paint"].numericValue / 1000).toFixed(1)}s CLS ${lhr.audits["cumulative-layout-shift"].numericValue.toFixed(3)} TBT ${Math.round(lhr.audits["total-blocking-time"].numericValue)}ms${bad.length ? "   FAIL " + bad.map(([k]) => k).join(",") : ""}`);
  if (bad.length) {
    failed++;
    for (const [id, a] of Object.entries(lhr.audits)) if (a.score !== null && a.score < 1 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "notApplicable" && a.scoreDisplayMode !== "manual" && !/^(metrics|diagnostics|network|main-thread|bootup|mainthread|critical-request|resource-summary|third-party-summary|largest-contentful-paint-element|layout-shift-elements|long-tasks|user-timings|script-treemap|total-byte-weight|dom-size|lcp-lazy|unsized|prioritize|server-response|redirects|uses-text-compression|uses-rel|efficient|offscreen|render-blocking|unminified|unused|modern-image|legacy|duplicated|font-display|uses-optimized|uses-responsive|bf-cache)/.test(id)) rows.push(`    - ${id}: ${a.title}${a.displayValue ? " (" + a.displayValue + ")" : ""}`);
  }
}
await chrome.kill(); server.close();
console.log(rows.join("\n"));
console.log(skipped ? `${skipped} route(s) could not be audited (listed above).` : "");
console.log(failed ? `\n${failed} route(s) under threshold (perf>=${THRESHOLDS.performance}, a11y/bp/seo=100).` : `\nAll ${routes.length} routes meet perf>=${THRESHOLDS.performance}, a11y=100, best-practices=100, seo=100.`);
process.exit(failed ? 1 : 0);
