// axe-core (WCAG 2.0/2.1/2.2 A+AA and best-practice) on every route in every state, once per engine.
import { spawn } from "node:child_process";
import { ROOT } from "./config.mjs";

export const run = async ({ base, engines, report }) => {
  for (const engine of engines) {
    const out = await new Promise((resolve) => {
      let buf = "";
      const p = spawn("node", ["scripts/axe-check.mjs"], { cwd: ROOT, env: { ...process.env, BASE: base, ENGINE: engine } });
      p.stdout.on("data", (d) => (buf += d)); p.stderr.on("data", (d) => (buf += d));
      p.on("close", (code) => resolve({ code, buf }));
    });
    const tail = out.buf.split("\n").filter((l) => /axe runs|violations|measured|needs-review|^  \S/.test(l) && !/^  needs-review/.test(l)).slice(-12).join("\n");
    console.log(`  ${engine}: exit ${out.code}\n${tail.replace(/^/gm, "    ")}`);
    if (out.code) for (const l of out.buf.split("\n").filter((x) => /CONTRAST|^  [a-z-]+:/.test(x) && !/needs-review/.test(x)).slice(0, 30)) report({ engine, mode: "axe", width: "-", route: "-", type: "axe", detail: l.trim().slice(0, 200) });
    if (out.code && !out.buf.includes("axe runs")) report({ engine, mode: "axe", width: "-", route: "-", type: "axe-crashed", detail: out.buf.slice(-300) });
  }
};
