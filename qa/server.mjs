// Static server that behaves like Netlify for the parts the QA suite depends on:
// pretty URLs (/about/methods -> about/methods.html), /_redirects, dist/404.html with a real 404 status,
// and the [[headers]] blocks in netlify.toml. `vite preview` does none of these.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json",
};

/** Minimal parser for the [[headers]] blocks used in netlify.toml (for = "...", then key = "value" lines). */
export function readHeaderRules(file = path.join(ROOT, "netlify.toml")) {
  if (!fs.existsSync(file)) return [];
  const rules = [];
  let cur = null;
  for (const raw of fs.readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    if (line === "[[headers]]") { cur = { for: "", values: {} }; rules.push(cur); continue; }
    if (!cur || !line || line.startsWith("#") || line.startsWith("[headers.values]")) continue;
    const m = line.match(/^([A-Za-z0-9_-]+)\s*=\s*"(.*)"$/);
    if (!m) continue;
    if (m[1] === "for") cur.for = m[2]; else cur.values[m[1]] = m[2];
  }
  return rules;
}
const matches = (pattern, p) => new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$").test(p);

export function readRedirects(dist) {
  const f = path.join(dist, "_redirects");
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    .map((l) => { const [from, to, code] = l.split(/\s+/); return { from, to, status: parseInt(code, 10) || 301 }; });
}

export function startServer({ dist = path.join(ROOT, "dist"), port = 0, applyHeaders = true } = {}) {
  const rules = applyHeaders ? readHeaderRules() : [];
  const redirects = readRedirects(dist);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    let p = decodeURIComponent(url.pathname);
    const send = (status, file, extra = {}) => {
      const headers = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", ...extra };
      for (const r of rules) if (matches(r.for, p)) Object.assign(headers, r.values);
      // Netlify serves text assets compressed (brotli, else gzip); do the same so size-sensitive checks (Lighthouse) are fair.
      const ae = String(req.headers["accept-encoding"] || "");
      const compressible = /^(text\/|application\/(json|javascript|xml)|image\/svg|font\/ttf)/.test(headers["Content-Type"]);
      if (compressible && /br/.test(ae)) { headers["Content-Encoding"] = "br"; headers.Vary = "Accept-Encoding"; res.writeHead(status, headers); return fs.createReadStream(file).pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })).pipe(res); }
      if (compressible && /gzip/.test(ae)) { headers["Content-Encoding"] = "gzip"; headers.Vary = "Accept-Encoding"; res.writeHead(status, headers); return fs.createReadStream(file).pipe(zlib.createGzip()).pipe(res); }
      res.writeHead(status, headers);
      fs.createReadStream(file).pipe(res);
    };
    const rd = redirects.find((r) => r.from === p);
    if (rd) { res.writeHead(rd.status, { Location: rd.to }); return res.end(); }
    const safe = path.normalize(p).replace(/^(\.\.[/\\])+/, "");
    const candidates = [safe, safe + ".html", path.join(safe, "index.html")];
    for (const c of candidates) {
      const f = path.join(dist, c);
      if (f.startsWith(dist) && fs.existsSync(f) && fs.statSync(f).isFile()) return send(200, f);
    }
    const nf = path.join(dist, "404.html");
    if (fs.existsSync(nf)) return send(404, nf);
    res.writeHead(404); res.end("not found");
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, port: server.address().port, url: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await startServer({ port: Number(process.env.PORT) || 4180 });
  console.log("serving dist at", url);
}
