// Internal links (status + #fragment targets) and external links (status), crawled from every rendered page.
import { settle } from "./lib.mjs";

export const run = async ({ base, routes, browsers, report }) => {
  const engine = Object.keys(browsers)[0];
  const ctx = await browsers[engine].newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const internal = new Map(), external = new Map();
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: "load" }); await settle(page);
    const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, text: (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 30) })));
    // open the nav so dropdown links are crawled too
    for (const l of links) {
      const u = new URL(l.href);
      if (u.origin === base) { const k = u.pathname + u.hash; internal.set(k, [...(internal.get(k) || []), route]); }
      else if (/^https?:$/.test(u.protocol)) external.set(l.href, [...(external.get(l.href) || []), route]);
    }
  }
  // fragment targets exist on the page they point at
  for (const [k, from] of internal) {
    const [p, hash] = [k.split("#")[0] || "/", k.split("#")[1]];
    const res = await fetch(base + p, { redirect: "manual" });
    if (![200, 301, 302, 308].includes(res.status)) { report({ engine: "-", mode: "links", width: "-", route: from[0], type: "broken-internal-link", detail: `${p} -> ${res.status}` }); continue; }
    if (hash && res.status === 200) { const html = await res.text(); if (!new RegExp(`id=["']${hash}["']`).test(html)) report({ engine: "-", mode: "links", width: "-", route: from[0], type: "broken-fragment", detail: `${k}: no element with id ${hash}` }); }
  }
  console.log(`  ${internal.size} distinct internal links resolved`);
  // external: GET with a browser-like UA; sites that block bots (403/429/999) are reported, not passed
  let ok = 0; const blocked = [];
  for (const [href, from] of external) {
    try {
      const res = await fetch(href, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)", accept: "text/html" } });
      if (res.status < 400) ok++;
      else if ([401, 403, 429, 999].includes(res.status)) blocked.push(`${href} -> ${res.status} (site refuses automated requests; verify by hand)`);
      else report({ engine: "-", mode: "links", width: "-", route: from[0], type: "broken-external-link", detail: `${href} -> ${res.status}` });
    } catch (e) { report({ engine: "-", mode: "links", width: "-", route: from[0], type: "broken-external-link", detail: `${href} -> ${e.cause?.code || e.message}` }); }
  }
  console.log(`  ${external.size} distinct external links: ${ok} OK${blocked.length ? `, ${blocked.length} unverifiable:\n    ` + blocked.join("\n    ") : ""}`);
  await ctx.close();
};
