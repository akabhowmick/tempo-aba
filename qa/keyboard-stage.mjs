// Scripted keyboard pass. Every route at 1280 and 390: skip link, focus order, focus visibility (and 3:1 ring contrast
// on the pixels around it for a sample of routes), reachability. Then the header menu, dropdowns and chat dialog
// (aria-expanded/aria-controls, Escape returns focus, focus trap).
import sharp from "sharp";
import { HEIGHT_FOR } from "./config.mjs";
import { settle } from "./lib.mjs";

const lum = (r, g, b) => [r, g, b].map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(...a), lum(...b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const parseRgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 4).map(Number);

const DESCRIBE = () => {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const fixed = (() => { for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).position === "fixed") return true; return false; })();
  el.setAttribute("data-qa-focused", "1");
  const hdr = document.querySelector("body header");
  const hpos = hdr ? getComputedStyle(hdr).position : "static";
  const hb = hdr && (hpos === "sticky" || hpos === "fixed") && scrollY > 0 ? hdr.getBoundingClientRect().bottom : 0;
  return {
    tag: el.tagName.toLowerCase(), text: (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40), href: el.getAttribute("href"),
    rect: { x: r.x, y: r.y, w: r.width, h: r.height }, docY: r.y + scrollY, fixed, inHeader: !!el.closest("header"), inFooter: !!el.closest("footer"), inDialog: !!el.closest("[role=dialog]"),
    outlineStyle: cs.outlineStyle, outlineWidth: parseFloat(cs.outlineWidth), outlineColor: cs.outlineColor, outlineOffset: parseFloat(cs.outlineOffset), boxShadow: cs.boxShadow,
    vw: innerWidth, vh: innerHeight, hb,
  };
};

const RING_SAMPLE_ROUTES = new Set(["/", "/contact", "/about/methods", "/resources/faq"]);

async function ringContrast(page, d0) {
  if (d0.outlineStyle === "none" || d0.rect.w < 2) return null;
  await page.waitForTimeout(250); // let scroll-into-view finish before measuring
  const d = (await page.evaluate(DESCRIBE)) || d0;
  const gap = Math.max(0, d.outlineOffset) + d.outlineWidth + 1.5; // just outside the ring
  const pad = Math.ceil(gap) + 4;
  const x0 = Math.max(0, Math.floor(d.rect.x - pad)), y0 = Math.max(0, Math.floor(d.rect.y - pad));
  const x1 = Math.min(d.vw, Math.ceil(d.rect.x + d.rect.w + pad)), y1 = Math.min(d.vh, Math.ceil(d.rect.y + d.rect.h + pad));
  if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  const buf = await page.screenshot({ clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, animations: "disabled" }).catch(() => null);
  if (!buf) return null;
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const sx = Math.min(info.width - 1, Math.max(0, Math.round((x - x0) * (info.width / (x1 - x0))))); const sy = Math.min(info.height - 1, Math.max(0, Math.round((y - y0) * (info.height / (y1 - y0))))); const i = (sy * info.width + sx) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
  const cx = d.rect.x + d.rect.w / 2, cy = d.rect.y + d.rect.h / 2;
  const pts = [[d.rect.x - gap, cy], [d.rect.x + d.rect.w + gap, cy], [cx, d.rect.y - gap], [cx, d.rect.y + d.rect.h + gap]].filter(([x, y]) => x >= 0 && y >= 0 && x < d.vw && y < d.vh);
  const ring = parseRgb(d.outlineColor);
  if (!pts.length) return null;
  // Four points around the element. Two of the four can land on neighbouring text of an inline link, so the
  // second-weakest point decides (a ring that fails against its real background fails at all four).
  const rs = pts.map(([x, y]) => ratio(ring, px(x, y))).sort((a, b) => a - b);
  return rs.length >= 3 ? rs[1] : rs[0];
}

export const run = async ({ base, routes, browsers, engines, report, quick }) => {
  let stops = 0, ringChecks = 0, minRing = 99;
  for (const engine of engines) for (const width of [1280, 390]) {
    const ctx = await browsers[engine].newContext({ viewport: { width, height: HEIGHT_FOR(width) }, reducedMotion: "reduce", hasTouch: false });
    const page = await ctx.newPage();
    const out = (route, state, i) => report({ engine, mode: "keyboard", width, route, state, ...i });
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: "load" }); await settle(page);
      await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
      await page.keyboard.press("Tab");
      const first = await page.evaluate(DESCRIBE);
      if (!first || !/skip/i.test(first.text) || first.href !== "#main-content") out(route, "first-tab", { type: "skip-link", detail: `first Tab stop is ${first ? `${first.tag} "${first.text}"` : "nothing"}, expected the skip link` });
      else {
        if (first.rect.w < 20 || first.rect.h < 20 || first.rect.y < -1 || first.rect.x < -1) out(route, "first-tab", { type: "skip-link-not-visible", detail: `skip link box ${JSON.stringify(first.rect)}` });
        await page.keyboard.press("Enter");
        await page.keyboard.press("Tab");
        const inMain = await page.evaluate(() => !!document.activeElement?.closest("main"));
        if (!inMain) out(route, "skip", { type: "skip-link-target", detail: "after activating the skip link, the next Tab stop is not inside <main>" });
        await page.goto(base + route, { waitUntil: "load" }); await settle(page);
        await page.keyboard.press("Tab");
      }
      const seq = first ? [await page.evaluate(DESCRIBE)] : [];
      const measure = async (d) => {
        if (!RING_SAMPLE_ROUTES.has(route) || d.outlineStyle === "none") return;
        const c = await ringContrast(page, d);
        if (c === null) return;
        ringChecks++; minRing = Math.min(minRing, c);
        if (c < 3) out(route, "focus", { type: "focus-ring-contrast", detail: `${d.tag} "${d.text}" ring ${c.toFixed(2)}:1 against its surroundings (needs 3:1)` });
      };
      if (seq[0]) await measure(seq[0]);
      for (let k = 0; k < 220; k++) {
        await page.keyboard.press("Tab");
        const d = await page.evaluate(DESCRIBE);
        if (!d) break;
        if (seq.some((s) => s.text === d.text && s.href === d.href && Math.abs(s.rect.y - d.rect.y) < 1 && s.tag === d.tag) && k > 3) break;
        seq.push(d);
        await measure(d);
      }
      stops += seq.length;
      let prev = null;
      for (const d of seq) {
        const visible = (d.outlineStyle !== "none" && d.outlineWidth >= 2) || (d.boxShadow && d.boxShadow !== "none");
        if (!visible) out(route, "focus", { type: "focus-not-visible", detail: `${d.tag} "${d.text}" has no outline (style ${d.outlineStyle}, width ${d.outlineWidth})` });
        if (d.hb && !d.inHeader && !d.fixed && d.rect.y < d.hb - 1) out(route, "obscured", { type: "focus-obscured-by-header", detail: `${d.tag} "${d.text}" top ${Math.round(d.rect.y)} is under the sticky header (bottom ${Math.round(d.hb)})` });
        if (prev && !d.fixed && !prev.fixed && d.docY < prev.docY - 12 && !(d.rect.x > prev.rect.x + 40) /* next column to the right */) out(route, "order", { type: "focus-order", detail: `"${prev.text}" (y ${Math.round(prev.docY)}) then "${d.text}" (y ${Math.round(d.docY)}): focus jumps up the page` });
        prev = d;
      }
      // everything interactive and visible must have been reachable
      const missed = await page.evaluate(() => [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary')]
        .filter((el) => !el.hasAttribute("data-qa-focused") && !el.disabled && el.tabIndex >= 0 && el.getClientRects().length && getComputedStyle(el).visibility !== "hidden" && !el.closest("details:not([open]) > :not(summary)"))
        .map((el) => `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`));
      for (const m of missed) out(route, "reach", { type: "keyboard-unreachable", detail: m });
      process.stdout.write(`\r  keyboard ${engine} ${width} ${route}`.padEnd(70));
    }
    // ---- widgets ----
    for (const route of ["/", "/contact"]) {
      await page.goto(base + route, { waitUntil: "load" }); await settle(page);
      if (width < 1024) {
        await page.focus("#menu");
        const exp0 = await page.getAttribute("#menu", "aria-expanded");
        if (exp0 !== "false") out(route, "menu", { type: "menu-aria", detail: `closed menu button aria-expanded=${exp0}` });
        await page.keyboard.press("Enter");
        await page.waitForTimeout(100);
        const exp1 = await page.getAttribute("#menu", "aria-expanded");
        const controls = await page.getAttribute("#menu", "aria-controls");
        if (exp1 !== "true") out(route, "menu", { type: "menu-aria", detail: `open menu button aria-expanded=${exp1}` });
        if (!controls || !(await page.locator("#" + controls).count())) out(route, "menu", { type: "menu-aria", detail: `aria-controls="${controls}" points at nothing while open` });
        for (const dir of ["Tab", "Shift+Tab"]) for (let k = 0; k < 45; k++) {
          await page.keyboard.press(dir);
          const inside = await page.evaluate(() => !!document.activeElement?.closest("header"));
          if (!inside) { out(route, "menu", { type: "focus-trap", detail: `${dir} #${k + 1} moved focus out of the open menu` }); break; }
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(100);
        const closed = await page.getAttribute("#menu", "aria-expanded");
        const active = await page.evaluate(() => document.activeElement?.id);
        if (closed !== "false") out(route, "menu", { type: "escape-closes", detail: "Escape did not close the mobile menu" });
        if (active !== "menu") out(route, "menu", { type: "escape-focus-return", detail: `after Escape focus is on "${active}", expected the menu button` });
      } else {
        const triggers = page.locator("header nav button[aria-expanded]");
        for (let k = 0; k < (await triggers.count()); k++) {
          const t = triggers.nth(k);
          await t.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
          const ex = await t.getAttribute("aria-expanded"); const ctl = await t.getAttribute("aria-controls");
          if (ex !== "true" || !ctl || !(await page.locator("#" + ctl).count())) out(route, "dropdown", { type: "menu-aria", detail: `dropdown ${k + 1}: aria-expanded=${ex}, aria-controls=${ctl}` });
          await page.keyboard.press("Tab");
          const inSub = await page.evaluate(() => !!document.activeElement?.closest(".dropdown"));
          if (!inSub) out(route, "dropdown", { type: "dropdown-reach", detail: `dropdown ${k + 1}: Tab after opening does not enter the submenu` });
          await page.keyboard.press("Escape"); await page.waitForTimeout(80);
          const back = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
          if ((await t.getAttribute("aria-expanded")) !== "false" || back !== ctl) out(route, "dropdown", { type: "escape-focus-return", detail: `dropdown ${k + 1}: Escape did not close it and return focus to its button` });
        }
      }
    }
    // chat dialog
    await page.goto(base + "/contact", { waitUntil: "load" }); await settle(page);
    const fab = page.locator("#chat-fab");
    await fab.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(150);
    const inDlg = await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"));
    if (!inDlg) out("/contact", "chat", { type: "dialog-focus", detail: "opening the chat dialog did not move focus into it" });
    for (let k = 0; k < 20; k++) { await page.keyboard.press("Tab"); if (!(await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]")))) { out("/contact", "chat", { type: "focus-trap", detail: `Tab #${k + 1} left the chat dialog` }); break; } }
    await page.keyboard.press("Escape"); await page.waitForTimeout(150);
    if ((await page.locator("#support-chat-dialog").count()) || !(await page.evaluate(() => document.activeElement?.id === "chat-fab"))) out("/contact", "chat", { type: "escape-focus-return", detail: "Escape did not close the chat dialog and return focus to the Chat button" });
    await ctx.close();
  }
  process.stdout.write("\n");
  console.log(`  ${stops} focus stops inspected; ring contrast measured at ${ringChecks} stops (weakest ${minRing === 99 ? "n/a" : minRing.toFixed(2) + ":1"})`);
};
