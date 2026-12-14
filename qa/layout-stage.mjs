// Layout matrix: every route x width x engine x mode x state.
import { WIDTHS, HEIGHT_FOR, LANDSCAPE_PHONE, NOT_FOUND_URL, CLS_LIMIT } from "./config.mjs";
import { launch, pool, scrollThrough, watch, CLS_INIT, settle, runLayout, runFab } from "./lib.mjs";

const SPACING_CSS = `*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}`;

/** Modes. `widths` limits where a stress mode runs (the default mode runs at every width). */
export const MODES = [
  { id: "default", widths: "all" },
  { id: "zoom200", widths: [1280, 1440, 1920], scale: 2, note: "200% browser zoom = half the CSS width at 2x" },
  { id: "font24", widths: [320, 375, 768, 1280], css: "html{font-size:24px !important}" },
  { id: "font32", widths: [375, 1280], css: "html{font-size:32px !important}" },
  { id: "spacing", widths: [320, 375, 768, 1280], css: SPACING_CSS },
  { id: "reflow400", widths: [320], viewport: { width: 320, height: 256 }, note: "1280x1024 at 400% zoom" },
  { id: "no-webfonts", widths: [320, 375, 1280], blockFonts: true },
  { id: "forced-colors", widths: [375, 1280], media: { forcedColors: "active" }, engines: ["chromium"], note: "WebKit has no forced-colors emulation" },
  { id: "contrast-more", widths: [375, 1280], media: { contrast: "more" } },
];

export const buildTasks = ({ engines, routes, widths, quick }) => {
  const tasks = [];
  for (const engine of engines) {
    for (const mode of MODES) {
      if (mode.engines && !mode.engines.includes(engine)) continue;
      const ws = mode.widths === "all" ? widths : mode.widths.filter((w) => !quick || widths.includes(w));
      for (const w of ws) tasks.push({ engine, mode, width: w, height: HEIGHT_FOR(w) });
      if (mode.id === "default") tasks.push({ engine, mode, width: LANDSCAPE_PHONE.width, height: LANDSCAPE_PHONE.height, landscape: true });
    }
  }
  return tasks;
};

export const runLayoutStage = async ({ base, routes, tasks, browsers, concurrency = 6, report }) => {
  let done = 0;
  await pool(tasks, concurrency, async (task) => {
    const { engine, mode, width, height, landscape } = task;
    const browser = browsers[engine];
    const vp = mode.viewport || { width: Math.round(width / (mode.scale || 1)), height: Math.round(height / (mode.scale || 1)) };
    const ctx = await browser.newContext({
      viewport: vp, deviceScaleFactor: mode.scale || 1, hasTouch: vp.width <= 1024, reducedMotion: mode.id === "default" ? "no-preference" : "reduce",
      colorScheme: "light",
    });
    if (mode.media) { /* applied per page below */ }
    if (mode.blockFonts) await ctx.route(/\.woff2?(\?.*)?$/, (r) => r.abort());
    if (engine === "chromium") await ctx.addInitScript(CLS_INIT);
    const page = await ctx.newPage();
    if (mode.media) await page.emulateMedia(mode.media).catch(() => {});
    let current = "";
    const tag = () => current;
    const noise = [];
    watch(page, base, noise, tag);
    const label = `${engine} ${mode.id} ${landscape ? "667x375" : vp.width + (mode.scale ? `(css, ${width}@200%)` : "")}`;
    for (const route of routes) {
      noise.length = 0;
      current = route;
      const is404 = route === NOT_FOUND_URL;
      try {
        await page.goto(base + route, { waitUntil: "load" });
        if (mode.css) await page.addStyleTag({ content: mode.css });
        await settle(page);
        await scrollThrough(page);
        await page.waitForTimeout(250);
        const emit = (state, list) => { for (const i of list) report({ engine, mode: mode.id, width: landscape ? "667x375" : width, route, state, ...i }); };
        if (engine === "chromium" && mode.id === "default") {
          const cls = await page.evaluate(() => window.__cls);
          if (cls >= CLS_LIMIT) emit("load", [{ type: "cls", detail: `CLS ${cls.toFixed(4)} >= ${CLS_LIMIT}` }]);
        }
        emit("closed", await runLayout(page, vp.width));
        emit("closed", await runFab(page));
        // menu open (any width where the hamburger shows), including 320
        const burger = page.locator("#menu");
        if (await burger.isVisible().catch(() => false)) {
          await burger.click();
          await page.waitForTimeout(150);
          emit("menu-open", await runLayout(page, vp.width));
          // expand the first submenu inside the mobile menu: the longest list
          const sub = page.locator("#mobile-menu button[aria-expanded]").nth(1);
          if (await sub.count()) { await sub.click(); await page.waitForTimeout(100); emit("menu-open+submenu", await runLayout(page, vp.width)); }
          await burger.click();
        } else {
          const triggers = page.locator('header nav button[aria-expanded]');
          const n = await triggers.count();
          for (let k = 0; k < n; k++) { await triggers.nth(k).click(); await page.waitForTimeout(100); emit(`dropdown-${k + 1}-open`, await runLayout(page, vp.width)); await page.keyboard.press("Escape"); }
        }
        // request noise: 404 page is expected to answer 404 for its own document
        for (const n of noise) { if (is404 && n.type === "console-error" && /status of 404/.test(n.detail)) continue; if (mode.blockFonts && (/woff2?/i.test(n.detail) || /ERR_FAILED/.test(n.detail))) continue; if (is404 && n.type === "http-404" && n.detail === base + route) continue; emit("load", [n]); }
      } catch (e) {
        report({ engine, mode: mode.id, width, route, state: "load", type: "harness-error", detail: String(e.message).split("\n")[0] });
      }
    }
    await ctx.close();
    done++;
    process.stdout.write(`\r  layout ${done}/${tasks.length}  ${label.padEnd(40)}`);
  });
  process.stdout.write("\n");
};
