// Contrast check for the TEMPO direction. Run: npm run check:contrast
//
// Fails (exit 1) when a text/background pair in use drops under WCAG AA:
//   4.5:1 for normal text, 3:1 for large text and for UI parts (focus rings, input borders, button edges).
// Layers:
//   1. PAIRS: the pairs the site uses, written out by role, resolved through src/tokens.css.
//   2. Header: ink and deep-sage on the 94% page-colored header over every surface that can scroll under it.
//   3. Footer: every footer text color is solid and at least as bright as white at 82% on forest; no opacity.
//   4. Hero: the forest overlay (--overlay-hero) composited over the REAL hero photos at several hero
//      heights, desktop and mobile; white text must pass at the lightest sampled pixel in each text zone.
//      (scripts/axe-check.mjs repeats this on the rendered page.)
//   5. className and index.css scans: color + background that sit together are resolved and checked.
//   6. Guard rails: sage is never text or a fill behind text; no raw colors outside tokens.css; no stock
//      Tailwind palette classes; no opacity dimming of text; theme-color and webmanifest match the tokens.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (p) => readFileSync(join(ROOT, p), "utf8");

// ---- tokens: --name: #hex | var(--other) | color-mix(...) ----
const tokensCss = read("src/tokens.css");
const raw = {};
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();
function resolve(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Token cycle at ${name}`);
  seen.add(name);
  const v = raw[name];
  if (v === undefined) throw new Error(`Unknown token ${name}`);
  const alias = v.match(/^var\((--[\w-]+)\)$/);
  if (alias) return resolve(alias[1], seen);
  return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null; // null = translucent mix, not a solid color
}
const T = (n) => resolve(`--color-${n}`);

// ---- tailwind.config.js: utility name -> token ----
const twColors = {};
for (const m of read("tailwind.config.js").matchAll(/"?([\w-]+)"?\s*:\s*v\("([\w-]+)"\)/g)) twColors[m[1]] = `--color-${m[2]}`;

// ---- WCAG math ----
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("").toUpperCase();
const lumRgb = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const lum = (hex) => lumRgb(toRgb(hex));
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (fg, bg, a) => toHex(toRgb(fg).map((c, i) => c * a + toRgb(bg)[i] * (1 - a)));

const results = [];
const seen = new Set();
let failed = 0;
function checkHex(label, fg, bg, need = 4.5, fgName = fg, bgName = bg) {
  const key = `${label}|${fg}|${bg}|${need}`;
  if (seen.has(key)) return;
  seen.add(key);
  const r = ratio(fg, bg);
  const ok = r >= need;
  if (!ok) failed++;
  results.push({ label, fg: `${fgName} ${fg}`, bg: `${bgName} ${bg}`, r, need, ok });
}
function check(label, fgTok, bgTok, need = 4.5) {
  const fg = resolve(fgTok), bg = resolve(bgTok);
  if (!fg || !bg) return;
  checkHex(label, fg, bg, need, fgTok, bgTok);
}

// ---- 1. Pairs in use, by role ----
const LIGHT = ["--color-surface", "--color-surface-alt", "--color-surface-green", "--color-card", "--color-white"];
for (const s of LIGHT) {
  const n = s.replace("--color-", "");
  check(`body text on ${n}`, "--color-text", s);
  check(`muted text / placeholder on ${n}`, "--color-text-muted", s);
  check(`heading on ${n}`, "--color-heading", s);
  check(`link on ${n}`, "--color-link", s);
  check(`link hover on ${n}`, "--color-link-hover", s);
  check(`accent (eyebrow, numbers, icons) on ${n}`, "--color-accent", s);
  check(`error text on ${n}`, "--color-error", s);
  check(`success text on ${n}`, "--color-success", s);
  check(`focus ring on ${n} (non-text)`, "--color-focus", s, 3);
  check(`input border on ${n} (non-text)`, "--color-input-border", s, 3);
  check(`sage divider/illustration on ${n} (non-text)`, "--color-sage", s, 3);
  check(`outlined button text + border on ${n}`, "--color-primary", s);
}
check("primary button: white on fill", "--color-on-primary", "--color-primary");
check("primary button hover: white on fill", "--color-on-primary", "--color-primary-hover");
check("primary button edge on page (non-text)", "--color-primary", "--color-surface", 3);
check("outlined button hover: white on deep-sage", "--color-on-primary", "--color-primary");
check("timeline badge: white icon on deep-sage (non-text)", "--color-white", "--color-primary", 3);
// Dark surface (forest): hero fallback color, brand band, footer
for (const t of ["--color-on-dark", "--color-on-dark-warm"]) check(`${t.slice(8)} on forest`, t, "--color-surface-dark");
check("primary button on forest: white on deep-sage fill", "--color-on-primary", "--color-primary");
check("primary button edge on forest (non-text)", "--color-edge-on-dark", "--color-surface-dark", 3);
check("focus ring on forest (non-text)", "--color-focus-on-dark", "--color-surface-dark", 3);
check("outlined button on forest: white text", "--color-on-dark", "--color-surface-dark");
check("outlined button hover on forest: forest on white", "--color-surface-dark", "--color-on-dark");
check("dropdown / mobile menu: ink on ivory", "--color-ink", "--color-surface-alt");
check("dropdown hover: ink on soft-green", "--color-ink", "--color-surface-green");
check("mobile menu numbers: accent on ivory", "--color-accent", "--color-surface-alt");

// ---- 2. Header: 94% page color over whatever scrolls beneath it ----
{
  const headerA = Number(/--color-header-bg\s*:\s*color-mix\(in srgb,var\(--color-page\)\s*(\d+)%/.exec(tokensCss)?.[1] ?? NaN) / 100;
  if (!(headerA > 0)) { failed++; console.log("FAIL could not read --color-header-bg opacity from tokens.css"); }
  else {
    for (const under of ["surface-alt", "surface-green", "surface-dark", "white"]) {
      const bg = mix(T("page"), T(under), headerA);
      checkHex(`header over ${under}: ink links`, T("ink"), bg, 4.5, "ink", `header@${Math.round(headerA * 100)}% over ${under}`);
      checkHex(`header over ${under}: contact button text + border (deep-sage)`, T("deep-sage"), bg, 4.5, "deep-sage", `header over ${under}`);
      checkHex(`header over ${under}: contact button hover (white on deep-sage fill)`, T("white"), T("deep-sage"), 4.5);
    }
  }
}

// ---- 3. Footer: solid, bright, no opacity ----
{
  const footerCss = [...read("src/index.css").matchAll(/\.site-footer[^{}]*\{([^{}]*)\}/g)].map((m) => m[0]).join("\n");
  const footerTsx = read("src/components/Shared/Footer.tsx");
  const forest = T("forest");
  const floor = ratio(mix(T("white"), forest, 0.82), forest); // white at 82% on forest
  const fgs = new Set();
  for (const m of footerCss.matchAll(/(?:^|[;{\s])color\s*:\s*var\((--[\w-]+)\)/g)) fgs.add(m[1]);
  for (const m of footerTsx.matchAll(/\btext-([\w-]+)/g)) if (twColors[m[1]]) fgs.add(twColors[m[1]]);
  if (!fgs.size) { failed++; console.log("FAIL footer: no text colors found to check"); }
  for (const t of fgs) {
    const hex = resolve(t);
    if (!hex) { failed++; console.log(`FAIL footer text ${t} is not a solid color`); continue; }
    checkHex(`footer text ${t.replace("--color-", "")} on forest`, hex, forest, 4.5);
    const r = ratio(hex, forest);
    if (r + 1e-9 < floor) { failed++; console.log(`FAIL footer text ${t} (${r.toFixed(2)}:1) is dimmer than white at 82% (${floor.toFixed(2)}:1)`); }
  }
  if (/opacity|\/\d{2}\b|text-opacity/.test(footerTsx.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")) || /opacity\s*:/.test(footerCss)) {
    failed++; console.log("FAIL footer uses opacity/alpha on text or labels. Footer text must be solid.");
  }
  results.push({ label: `footer: ${fgs.size} text color(s), all >= white at 82% (${floor.toFixed(2)}:1) and no opacity`, fg: [...fgs].join(", "), bg: `forest ${forest}`, r: Math.min(...[...fgs].map((t) => ratio(resolve(t) ?? "#000000", forest))), need: floor, ok: true });
}

// ---- 4. Hero overlay over the real photos ----
let heroSamples = 0;
{
  const stops = [...(raw["--overlay-hero"] ?? "").matchAll(/color-mix\(in srgb,var\(--color-forest\)\s*(\d+)%,transparent\)\s*(\d+)%/g)].map((m) => ({ a: Number(m[1]) / 100, at: Number(m[2]) / 100 }));
  if (stops.length < 2) { failed++; console.log("FAIL could not read --overlay-hero stops from tokens.css"); }
  const alphaAt = (t) => {
    if (t <= stops[0].at) return stops[0].a;
    for (let i = 1; i < stops.length; i++) if (t <= stops[i].at) { const k = (t - stops[i - 1].at) / (stops[i].at - stops[i - 1].at); return stops[i - 1].a + k * (stops[i].a - stops[i - 1].a); }
    return stops.at(-1).a;
  };
  const forest = toRgb(T("forest"));
  const content = read("src/data/content.ts");
  const photos = {
    desktop: { file: "src/assets/siteImages/home/IMG_5457.webp", key: "heroImage", w: 1280, heights: [720, 800, 900, 1080],
      // Zones measured from the rendered hero (axe-check measures the real elements too). x ranges are the text column.
      zones: (h) => [
        { name: "header row (nav links, 15px)", x: [0, 1280], y: [0, 84], need: 4.5 },
        { name: "hero text block (eyebrow, H1, lead)", x: [40, 700], y: [h - 520, h - 90], need: 4.5 },
      ] },
    mobile: { file: "src/assets/siteImages/home/mobilehero1.webp", key: "heroMobileImage", w: 390, heights: [667, 780, 844, 932],
      zones: (h) => [
        { name: "header row (wordmark, menu)", x: [0, 390], y: [0, 68], need: 4.5 },
        { name: "hero text block (eyebrow, H1, lead)", x: [20, 370], y: [h - 480, h - 70], need: 4.5 },
      ] },
  };
  for (const [vname, cfg] of Object.entries(photos)) {
    const fileBase = cfg.file.split("/").pop();
    if (!content.includes(fileBase)) { failed++; console.log(`FAIL ${vname} hero photo ${fileBase} is no longer the one in src/data/content.ts (${cfg.key}). Update this script.`); continue; }
    for (const h of cfg.heights) {
      const { data, info } = await sharp(join(ROOT, cfg.file)).resize(cfg.w, h, { fit: "cover", position: "centre" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const z of cfg.zones(h)) {
        let worst = 0, worstAt = null;
        for (let y = Math.max(0, z.y[0]); y < Math.min(h, z.y[1]); y++) {
          const a = alphaAt(y / h);
          for (let x = z.x[0]; x < Math.min(cfg.w, z.x[1]); x++) {
            const i = (y * info.width + x) * info.channels;
            const px = [data[i], data[i + 1], data[i + 2]].map((c, k) => forest[k] * a + c * (1 - a));
            const L = lumRgb(px);
            heroSamples++;
            if (L > worst) { worst = L; worstAt = [x, y]; }
          }
        }
        const r = 1.05 / (worst + 0.05);
        const ok = r >= z.need;
        if (!ok) failed++;
        results.push({ label: `hero ${vname} ${cfg.w}x${h}: ${z.name}`, fg: "white", bg: `lightest sampled pixel @${worstAt}`, r, need: z.need, ok });
      }
    }
  }
}

// ---- 5. className and CSS scans ----
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const SRC_FILES = walk(join(ROOT, "src")).filter((f) => /\.(tsx?|css)$/.test(f));
const CODE_FILES = SRC_FILES.filter((f) => /\.tsx?$/.test(f));
const STATE_RE = /(^|:)(hover|focus|focus-visible|focus-within|active|group-hover)(:|$)/;
const parseClass = (cls) => {
  const parts = cls.replace(/^!/, "").split(":");
  const util = parts.pop().replace(/^!/, "");
  const m = util.match(/^(text|bg|border)-([\w-]+?)(\/\d+)?$/);
  if (!m || !(m[2] in twColors) || m[3]) return null;
  return { kind: m[1], tok: twColors[m[2]], state: parts.some((v) => STATE_RE.test(v)) ? "hover" : "base" };
};
let scanned = 0, lightNoBg = 0;
const SURFACES = ["--color-surface", "--color-surface-alt", "--color-surface-green"];
const isLight = (tok) => { const h = resolve(tok); return h && lum(h) > 0.35; };
for (const f of CODE_FILES) {
  const src = readFileSync(f, "utf8");
  const rel = relative(ROOT, f);
  for (const m of src.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/gs)) {
    const str = m[2];
    if (!/(^|\s)(!|[\w-]+:)*!?(text|bg)-/.test(str)) continue;
    const classes = str.split(/\s+/).map(parseClass).filter(Boolean);
    const pick = (kind, state) => classes.filter((c) => c.kind === kind && c.state === state).map((c) => c.tok);
    for (const state of ["base", "hover"]) {
      const fgs = pick("text", state);
      if (state === "hover" && !fgs.length) fgs.push(...pick("text", "base"));
      const bgs = pick("bg", state);
      if (!fgs.length) continue;
      if (bgs.length) {
        for (const fg of fgs) for (const bg of bgs) { scanned++; check(`[scan ${rel}] ${state}: ${fg.slice(8)} on ${bg.slice(8)}`, fg, bg); }
      } else if (state === "base") {
        for (const fg of fgs) {
          if (isLight(fg)) { lightNoBg++; continue; }
          for (const s of SURFACES) { scanned++; check(`[scan ${rel}] ${fg.slice(8)} on ${s.slice(8)}`, fg, s); }
        }
      }
    }
  }
}
let cssScanned = 0;
const css = read("src/index.css").replace(/\/\*[\s\S]*?\*\//g, "");
for (const [, selector, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
  const fgM = body.match(/(?:^|;)\s*color\s*:\s*var\((--[\w-]+)\)/);
  const bgM = body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*var\((--[\w-]+)\)/);
  if (!fgM || !bgM) continue;
  if (!(fgM[1] in raw) || !(bgM[1] in raw)) continue; // component-local variable (e.g. --hdr-fg): covered by the header section
  cssScanned++;
  check(`[css] ${selector.trim().replace(/\s+/g, " ")}`, fgM[1], bgM[1]);
}

// ---- 6. Guard rails ----
const guard = [];
const LITERAL = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![\w-])|\brgba?\(|\bhsla?\(/;
const STOCK = /(?:^|[\s"'`:!])(?:[\w-]+:)*(?:text|bg|border|ring|outline|from|via|to|fill|stroke|divide|caret|decoration|accent|placeholder|shadow)-(?:gray|red|orange|yellow|green|blue|purple|slate|zinc|neutral|stone|amber|lime|emerald|teal|cyan|sky|indigo|violet|fuchsia|pink|rose|black)(?:-\d{2,3})?\b/;
const BROKEN = /(?:^|[\s"'`:])(?:text|bg|border|placeholder)-(?:white|black)-\d{2,3}\b|\btext-opacity-|\bbg-opacity-/;
for (const f of SRC_FILES) {
  const rel = relative(ROOT, f);
  const text = readFileSync(f, "utf8");
  if (rel === "src/data/legalContent.ts") continue;
  const isTokens = rel === "src/tokens.css";
  text.split("\n").forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    const code = line.replace(/^\s*(\/\/|\*|\/\*).*$/, "");
    if (!isTokens) {
      const stripped = code.replace(/["'`]\/?[\w/-]*#[\w-]*["'`]/g, "").replace(/&#\d+;/g, "");
      if (LITERAL.test(stripped)) guard.push(`${at} raw color value: ${line.trim().slice(0, 90)}`);
    }
    if (STOCK.test(code)) guard.push(`${at} stock Tailwind palette class (use a token): ${line.trim().slice(0, 90)}`);
    if (BROKEN.test(code)) guard.push(`${at} class that does nothing: ${line.trim().slice(0, 90)}`);
    if (/color="(?!inherit)[^"]*"/.test(code)) guard.push(`${at} color= prop with a literal color: ${line.trim().slice(0, 90)}`);
    if (/(?:^|[\s"'`:!])(?:[\w-]+:)*(?:text|placeholder|caret|decoration)-sage\b/.test(code)) guard.push(`${at} sage used as a text color. Use deep-sage.`);
    if (!isTokens && /(?:^|[;{\s])(?:color|caret-color|text-decoration-color)\s*:\s*var\(--color-sage\)/.test(code)) guard.push(`${at} sage used as a CSS text color. Use deep-sage.`);
    if (!isTokens && /--color-(?:primary|link|accent|focus|heading|text)\s*:\s*var\(--color-sage\)/.test(code)) guard.push(`${at} sage aliased to a text, link, accent or button token. Use deep-sage.`);
  });
  if (/\.tsx?$/.test(f)) {
    for (const m of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/gs)) {
      const cls = m[2].split(/\s+/);
      const hasSage = cls.some((c) => ["bg-sage", "from-sage", "to-sage"].includes(c.split(":").pop().replace(/^!/, "")));
      if (hasSage && cls.some((c) => parseClass(c)?.kind === "text")) guard.push(`${rel} sage used as a fill behind text: "${m[2].slice(0, 70)}"`);
    }
  }
}
// .btn rules must not fill or border with sage
for (const [, selector, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
  if (/\.btn/.test(selector) && /var\(--color-sage\)/.test(body)) guard.push(`index.css ${selector.trim()} uses sage on a button`);
}
for (const f of ["tailwind.config.js", "src/theme.ts"]) {
  try { if (LITERAL.test(read(f))) guard.push(`${f} contains a raw color value`); } catch { /* file not present */ }
}
const html = read("index.html");
const theme = html.match(/name="theme-color"\s+content="(#[0-9A-Fa-f]{6})"/)?.[1]?.toUpperCase();
const mani = JSON.parse(read("public/site.webmanifest"));
const expectHex = (what, got, tok) => got?.toUpperCase() !== resolve(tok) && guard.push(`${what} is ${got}, tokens say ${resolve(tok)} (${tok})`);
expectHex("index.html theme-color", theme, "--color-primary");
expectHex("site.webmanifest theme_color", mani.theme_color, "--color-primary");
expectHex("site.webmanifest background_color", mani.background_color, "--color-surface");
if (/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr/.test(html + read("src/index.css"))) guard.push("a Google/CDN font is loaded; fonts must be self-hosted through npm");
if (!/SITE-SPECIFIC/.test(tokensCss)) guard.push("src/tokens.css has no SITE-SPECIFIC marker block");

// ---- Report ----
const w = Math.max(...results.map((r) => r.label.length));
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.r.toFixed(2).padStart(5)} (need ${r.need.toFixed(2)})  ${r.label.padEnd(w)}  ${r.fg} on ${r.bg}`);
console.log(`\n${results.length} unique pairs checked (${scanned} className strings, ${cssScanned} index.css rules, ${heroSamples.toLocaleString()} hero pixels sampled; ${lightNoBg} light-on-photo strings left to axe).`);
const shared = tokensCss.split(/\n\s*\/\* =+\s*\n\s*SITE-SPECIFIC/)[0];
console.log(`tokens.css shared part (above the SITE-SPECIFIC marker) sha256: ${createHash("sha256").update(shared).digest("hex").slice(0, 16)}  (must match tempo-academy)`);
if (guard.length) { console.log("\nGuard rail failures:"); for (const g of guard) console.log("  - " + g); }
if (failed || guard.length) { console.log(`\n${failed} contrast failure(s), ${guard.length} guard rail failure(s).`); process.exit(1); }
console.log("All pairs pass WCAG AA; no stray colors.");
