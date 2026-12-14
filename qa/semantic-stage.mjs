// Document semantics on every route (both engines), cross-page uniqueness, response headers, redirects and 404.
import { SITE } from "./config.mjs";
import { readHeaderRules } from "./server.mjs";
import { settle, runSemantics } from "./lib.mjs";

export const run = async ({ base, routes, browsers, engines, report }) => {
  const facts = [];
  for (const engine of engines) {
    const ctx = await browsers[engine].newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: "load" }); await settle(page);
      const { issues, facts: f } = await runSemantics(page);
      for (const i of issues) report({ engine, mode: "semantic", width: 390, route, state: "closed", ...i });
      if (engine === engines[0]) facts.push({ route, ...f });
    }
    await ctx.close();
  }
  // titles, descriptions, canonicals
  const seen = (key) => { const m = new Map(); for (const f of facts) m.set(f[key], [...(m.get(f[key]) || []), f.route]); return m; };
  for (const [t, rs] of seen("title")) if (rs.length > 1) report({ engine: "-", mode: "semantic", width: "-", route: rs.join(", "), type: "duplicate-title", detail: `"${t}"` });
  for (const f of facts) {
    const expected = SITE + (f.route === "/" ? "/" : f.route);
    const noindex = /noindex/.test(f.robots);
    if (!f.desc) report({ engine: "-", mode: "semantic", width: "-", route: f.route, type: "meta-description", detail: "missing" });
    if (!noindex && f.canonical !== expected && f.canonical?.toLowerCase() !== expected.toLowerCase()) report({ engine: "-", mode: "semantic", width: "-", route: f.route, type: "canonical", detail: `${f.canonical} != ${expected}` });
  }
  // 404 and redirect behaviour, and security headers on every kind of response
  const want = readHeaderRules().flatMap((r) => (r.for === "/*" ? Object.keys(r.values) : []));
  const probe = async (p, expectStatus) => {
    const res = await fetch(base + p, { redirect: "manual" });
    if (res.status !== expectStatus) report({ engine: "-", mode: "http", width: "-", route: p, type: "status", detail: `expected ${expectStatus}, got ${res.status}` });
    return res;
  };
  const nf = await probe("/definitely/not/here", 404);
  const nfHtml = await nf.text();
  if (!/noindex/.test(nfHtml)) report({ engine: "-", mode: "http", width: "-", route: "404", type: "404-noindex", detail: "404 page lacks robots noindex" });
  const careers = await probe("/careers", 301);
  if (!/\/contact$/.test(careers.headers.get("location") || "")) report({ engine: "-", mode: "http", width: "-", route: "/careers", type: "redirect-target", detail: careers.headers.get("location") });
  for (const p of ["/", routes[3], "/definitely/not/here"]) {
    const res = await fetch(base + p);
    for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy"]) if (!res.headers.get(h)) report({ engine: "-", mode: "http", width: "-", route: p, type: "security-header", detail: `missing ${h}` });
    if (res.headers.get("x-content-type-options") !== "nosniff") report({ engine: "-", mode: "http", width: "-", route: p, type: "security-header", detail: "x-content-type-options is not nosniff" });
  }
  void want;
  console.log(`  ${routes.length} routes x ${engines.length} engines checked; titles unique: ${new Set(facts.map((f) => f.title)).size}/${facts.length}`);
};
