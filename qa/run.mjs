// npm run qa [-- --quick] [-- --engine=chromium] [-- --stage=layout,keyboard,...]
import fs from "node:fs";
import path from "node:path";
import { ROOT, ENGINES, WIDTHS, routesFromDist, NOT_FOUND_URL } from "./config.mjs";
import { startServer } from "./server.mjs";
import { launch } from "./lib.mjs";
import { buildTasks, runLayoutStage } from "./layout-stage.mjs";

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] ?? d;
const flag = (k) => process.argv.includes(`--${k}`);
const quick = flag("quick");
const engines = (arg("engine", ENGINES.join(","))).split(",");
const stages = arg("stage", "layout,states,keyboard,semantic,links,axe,seo").split(",");
let routes = routesFromDist();
if (arg("routes")) routes = arg("routes").split(",");
else if (quick) routes = ["/", "/about/methods", "/contact", "/legal", "/resources/faq", "/services/home", "/about/members/cynthia", "/legal/privacy-policy"];
const widths = quick ? [320, 375, 768, 1024, 1280] : WIDTHS;

const failures = [];
const report = (f) => failures.push(f);
const { server, url: base } = await startServer({});
console.log(`QA against ${base} (dist build). Engines: ${engines.join(", ")}. Routes: ${routes.length}${quick ? " (quick subset)" : ""}.`);
const browsers = {};
for (const e of engines) browsers[e] = await launch(e);
const t0 = Date.now();

if (stages.includes("layout")) {
  const tasks = buildTasks({ engines, routes: [...routes, NOT_FOUND_URL], widths, quick });
  console.log(`\n[layout] ${tasks.length} browser sessions x ${routes.length + 1} routes`);
  await runLayoutStage({ base, routes: [...routes, NOT_FOUND_URL], tasks, browsers, report });
}
for (const stage of ["states", "keyboard", "semantic", "links", "axe", "seo"]) {
  if (!stages.includes(stage)) continue;
  const f = `./${stage}-stage.mjs`;
  if (!fs.existsSync(path.join(ROOT, "qa", `${stage}-stage.mjs`))) { console.log(`\n[${stage}] not implemented yet`); continue; }
  console.log(`\n[${stage}]`);
  const mod = await import(f);
  await mod.run({ base, routes, browsers, engines, report, widths, quick });
}

for (const b of Object.values(browsers)) await b.close();
server.close();

// ---- summary ----
const norm = (d) => String(d).replace(/\d+(\.\d+)?/g, "#");
const groups = new Map();
for (const f of failures) {
  const key = `${f.type}|${norm(f.detail)}`;
  const g = groups.get(key) || { type: f.type, detail: f.detail, n: 0, where: new Set(), example: f };
  g.n++; g.where.add(`${f.engine}/${f.mode}/${f.width}`); groups.set(key, g);
}
fs.mkdirSync(path.join(ROOT, "qa/.cache"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "qa/.cache/last-report.json"), JSON.stringify(failures, null, 1));
const byType = {};
for (const f of failures) byType[f.type] = (byType[f.type] || 0) + 1;
console.log(`\n==== QA summary (${((Date.now() - t0) / 1000).toFixed(0)}s) ====`);
if (!failures.length) console.log("No failures.");
else {
  console.log(Object.entries(byType).map(([k, v]) => `${k}: ${v}`).join("\n"));
  console.log("\nDistinct problems (first 60):");
  [...groups.values()].sort((a, b) => b.n - a.n).slice(0, 60).forEach((g) => {
    const e = g.example;
    console.log(`- [${g.type}] x${g.n}  e.g. ${e.engine}/${e.mode}/${e.width} ${e.route} (${e.state || ""}): ${g.detail}`);
  });
  console.log(`\nFull list: qa/.cache/last-report.json (${failures.length} entries)`);
}
process.exit(failures.length ? 1 : 0);
