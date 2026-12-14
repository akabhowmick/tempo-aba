import { chromium, webkit } from "playwright";
import { layoutChecks, fabClear, semanticChecks } from "./in-page.mjs";
import { STACKING_ALLOWLIST, TOUCH_MAX_WIDTH, CLS_LIMIT } from "./config.mjs";

export const launchers = { chromium, webkit };

export const launch = async (engine) => {
  try {
    return await launchers[engine].launch();
  } catch (e) {
    throw new Error(`Could not launch ${engine}: ${String(e.message).split("\n")[0]}`);
  }
};

/** Run async tasks with a concurrency limit. */
export const pool = async (items, limit, fn) => {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
};

export const scrollThrough = (page) => page.evaluate(async () => {
  const h = document.documentElement.scrollHeight;
  for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  window.scrollTo(0, 0);
});

/** Collects console problems and failed requests for one page. */
export const watch = (page, base, issues, tag) => {
  const same = (u) => u.startsWith(base);
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) issues.push({ type: "console-" + m.type(), detail: m.text().slice(0, 200), state: tag() }); });
  page.on("pageerror", (e) => issues.push({ type: "page-error", detail: String(e.message).slice(0, 200), state: tag() }));
  page.on("requestfailed", (r) => { if (!/ERR_ABORTED|cancelled|NSURLErrorCancelled/i.test(r.failure()?.errorText || "")) issues.push({ type: "request-failed", detail: `${r.url()} ${r.failure()?.errorText}`, state: tag() }); });
  page.on("response", (r) => { if (r.status() >= 400 && same(r.url()) && !r.url().endsWith("/favicon.ico")) issues.push({ type: "http-" + r.status(), detail: r.url(), state: tag() }); });
};

export const CLS_INIT = `window.__cls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}`;

export const settle = async (page) => {
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(120);
};

export const runLayout = async (page, width) => { await page.evaluate(() => window.scrollTo(0, 0)); return page.evaluate(layoutChecks, { touch: width <= TOUCH_MAX_WIDTH, stacking: STACKING_ALLOWLIST }); };
export const runFab = (page) => page.evaluate(fabClear);
export const runSemantics = (page) => page.evaluate(semanticChecks);
export { CLS_LIMIT };
