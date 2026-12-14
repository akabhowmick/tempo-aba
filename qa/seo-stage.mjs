import { spawnSync } from "node:child_process";
import { ROOT } from "./config.mjs";
export const run = async ({ report }) => {
  const r = spawnSync("node", ["scripts/check-seo.mjs"], { cwd: ROOT, encoding: "utf8" });
  console.log("  " + (r.stdout + r.stderr).trim().split("\n").slice(-3).join("\n  "));
  if (r.status) report({ engine: "-", mode: "seo", width: "-", route: "-", type: "seo", detail: (r.stdout + r.stderr).slice(0, 300) });
};
