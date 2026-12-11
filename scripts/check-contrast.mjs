// Contrast check for the brand tokens. Run: npm run check:contrast
//
// Fails (exit 1) if any text/background pair in use drops under WCAG AA:
//   4.5:1 for normal text, 3:1 for large text and for UI parts (focus rings, input borders).
// Layers:
//   1. PAIRS below: the pairs the site uses, written out by role.
//   2. A scan of every className string in src (.ts/.tsx): the text color and background color that
//      sit in the same string are resolved through tailwind.config.js to tokens and checked,
//      including hover/focus states. Dark text with no background in its string is checked against
//      the three surfaces (page, alt section, card). Light text with no background (on photos, or
//      inside a deep-sage parent) is context-dependent: it is counted, not guessed, and axe covers it.
//   3. A scan of src/index.css rules that set both `color` and a background.
//   4. Guard rails: sage is never a text/link color or a fill behind text; no raw colors outside
//      tokens.css; no stock Tailwind palette classes; index.html theme-color and
//      site.webmanifest match the tokens.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (p) => readFileSync(join(ROOT, p), "utf8");

// ---- tokens: --name: #hex | var(--other) | color-mix(...) ----
const raw = {};
for (const m of read("src/tokens.css").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();
function resolve(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Token cycle at ${name}`);
  seen.add(name);
  const v = raw[name];
  if (v === undefined) throw new Error(`Unknown token ${name}`);
  const alias = v.match(/^var\((--[\w-]+)\)$/);
  if (alias) return resolve(alias[1], seen);
  return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null; // null = translucent mix, not a solid color
}

// ---- tailwind.config.js: utility name -> token (e.g. "deep-sage" -> --color-deep-sage) ----
const twColors = {};
for (const m of read("tailwind.config.js").matchAll(/"?([\w-]+)"?\s*:\s*v\("([\w-]+)"\)/g)) twColors[m[1]] = `--color-${m[2]}`;

// ---- WCAG math ----
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const results = [];
const seenLabels = new Set();
let failed = 0;
function checkHex(label, fg, bg, need = 4.5, fgName = fg, bgName = bg) {
  const key = `${label}|${fg}|${bg}|${need}`;
  if (seenLabels.has(key)) return;
  seenLabels.add(key);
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
const SURFACES = ["--color-surface", "--color-surface-alt", "--color-card"];
for (const s of SURFACES) {
  check(`body text on ${s}`, "--color-text", s);
  check(`muted text / placeholder on ${s}`, "--color-text-muted", s);
  check(`heading on ${s}`, "--color-heading", s);
  check(`link on ${s}`, "--color-link", s);
  check(`link hover on ${s}`, "--color-link-hover", s);
  check(`error text on ${s}`, "--color-error", s);
  check(`success text on ${s}`, "--color-success", s);
  check(`focus ring on ${s} (non-text)`, "--color-focus", s, 3);
  check(`input border on ${s} (non-text)`, "--color-input-border", s, 3);
}
check("primary button: white on fill", "--color-on-primary", "--color-primary");
check("primary button hover", "--color-on-primary", "--color-primary-hover");
check("primary button edge on page (non-text)", "--color-primary", "--color-surface", 3);
check("secondary button: text on page", "--color-primary", "--color-surface");
check("secondary button: text on soft-green (hover)", "--color-primary", "--color-surface-alt");
check("inverted button on deep-sage: text", "--color-primary", "--color-surface");
check("inverted button hover on deep-sage: text", "--color-primary", "--color-surface-alt");
check("inverted button edge on deep-sage (non-text)", "--color-surface", "--color-primary", 3);
for (const t of ["--color-on-dark", "--color-on-dark-soft", "--color-on-dark-heading"]) {
  check(`${t} on deep-sage (header, footer, timeline cards)`, t, "--color-primary");
}
check("on-dark text on hover tint (dropdown rows)", "--color-on-dark", "--color-primary-hover");
check("on-dark-soft hover on deep-sage", "--color-on-dark-soft", "--color-primary");
check("focus ring on deep-sage surfaces (non-text)", "--color-focus-on-dark", "--color-primary", 3);
check("timeline icon: soft-green on deep-sage", "--color-soft-green", "--color-primary");

// Worst case for white text on a photo card: a pure-white photo under the 40% dark overlay,
// then the deep-sage gradient at its strongest where the title sits (~70% of 85% opacity).
{
  const white = [255, 255, 255];
  const under = white.map((c) => c * 0.6); // 40% black overlay on white
  const sage = [1, 3, 5].map((i) => parseInt(resolve("--color-deep-sage").slice(i, i + 2), 16));
  const a = 0.7;
  const mix = under.map((c, i) => Math.round(a * sage[i] + (1 - a) * c));
  const hex = "#" + mix.map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase();
  checkHex("service card title: white on worst-case photo + overlay + gradient", "#FFFFFF", hex, 4.5, "white", "mix");
}

// ---- 2. className scan ----
function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const SRC_FILES = walk(join(ROOT, "src")).filter((f) => /\.(tsx?|css|json)$/.test(f));
const CODE_FILES = SRC_FILES.filter((f) => /\.tsx?$/.test(f));

const STATE_RE = /(^|:)(hover|focus|focus-visible|focus-within|active|group-hover)(:|$)/;
const parseClass = (cls) => {
  const parts = cls.replace(/^!/, "").split(":");
  const util = parts.pop().replace(/^!/, "");
  const variants = parts;
  const m = util.match(/^(text|bg|border)-([\w-]+?)(\/\d+)?$/);
  if (!m || !(m[2] in twColors) || m[3]) return null;
  return { kind: m[1], tok: twColors[m[2]], state: variants.some((v) => STATE_RE.test(v)) ? "hover" : "base" };
};

let scanned = 0, lightNoBg = 0;
const LIGHT = (tok) => { const h = resolve(tok); return h && lum(h) > 0.35; };
for (const f of CODE_FILES) {
  const src = readFileSync(f, "utf8");
  const rel = relative(ROOT, f);
  for (const m of src.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/gs)) {
    const str = m[2];
    if (!/(^|\s)(!|[\w-]+:)*!?(text|bg)-/.test(str)) continue;
    const classes = str.split(/\s+/).map(parseClass).filter(Boolean);
    const pick = (kind, state) => classes.filter((c) => c.kind === kind && c.state === state).map((c) => c.tok);
    for (const state of ["base", "hover"]) {
      const fgs = [...pick("text", state), ...(state === "hover" ? [] : [])];
      if (state === "hover" && !fgs.length) fgs.push(...pick("text", "base"));
      const bgs = pick("bg", state).length ? pick("bg", state) : state === "hover" ? [] : [];
      const bgBase = pick("bg", "base");
      const useBgs = bgs.length ? bgs : state === "hover" ? [] : bgBase;
      if (!fgs.length) continue;
      if (useBgs.length) {
        for (const fg of fgs) for (const bg of useBgs) { scanned++; check(`[scan ${rel}] ${state}: ${fg.slice(8)} on ${bg.slice(8)}`, fg, bg); }
      } else if (state === "base") {
        for (const fg of fgs) {
          if (LIGHT(fg)) { lightNoBg++; continue; }
          for (const s of SURFACES) { scanned++; check(`[scan ${rel}] ${fg.slice(8)} on ${s.slice(8)}`, fg, s); }
        }
      }
    }
  }
}

// ---- 3. Scan src/index.css rules that set color + background ----
const css = read("src/index.css").replace(/\/\*[\s\S]*?\*\//g, "");
let cssScanned = 0;
for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const fgM = body.match(/(?:^|;)\s*color\s*:\s*var\((--[\w-]+)\)/);
  const bgM = body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*var\((--[\w-]+)\)/);
  if (!fgM || !bgM) continue;
  cssScanned++;
  check(`[css] ${selector.trim().replace(/\s+/g, " ")}`, fgM[1], bgM[1]);
}

// ---- 4. Guard rails ----
const guard = [];
const SAGE = twColors["sage"];
const LITERAL = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![\w-])|\brgba?\(|\bhsla?\(/;
const STOCK = /(?:^|[\s"'`:!])(?:[\w-]+:)*(?:text|bg|border|ring|outline|from|via|to|fill|stroke|divide|caret|decoration|accent|placeholder|shadow)-(?:gray|red|orange|yellow|green|blue|purple|slate|zinc|neutral|stone|amber|lime|emerald|teal|cyan|sky|indigo|violet|fuchsia|pink|rose)-\d{2,3}\b/;
const BROKEN = /(?:^|[\s"'`:])(?:text|bg|border|placeholder)-(?:white|black)-\d{2,3}\b|\btext-opacity-|\bbg-opacity-/;
for (const f of SRC_FILES) {
  const rel = relative(ROOT, f);
  const text = readFileSync(f, "utf8");
  const isTokens = rel === "src/tokens.css";
  text.split("\n").forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    if (!isTokens) {
      // route anchors like "#main-content" or href="#" are not colors
      const stripped = line.replace(/["'`]\/?[\w/-]*#[\w-]*["'`]/g, "").replace(/&#\d+;/g, "");
      if (LITERAL.test(stripped)) guard.push(`${at} raw color value: ${line.trim().slice(0, 90)}`);
    }
    if (STOCK.test(line)) guard.push(`${at} stock Tailwind palette class (use a token): ${line.trim().slice(0, 90)}`);
    if (BROKEN.test(line)) guard.push(`${at} class that does nothing (white-NNN, opacity utility on a var color): ${line.trim().slice(0, 90)}`);
    if (/color="(?!inherit)[^"]*"/.test(line)) guard.push(`${at} color= prop with a literal color: ${line.trim().slice(0, 90)}`);
    // sage as text / link / fill behind text
    if (new RegExp(`(?:^|[\\s"'\`:!])(?:[\\w-]+:)*(?:text|placeholder|caret|decoration)-sage\\b`).test(line)) guard.push(`${at} sage used as a text color. Use deep-sage.`);
    if (/color\s*:\s*var\(--color-sage\)/.test(line)) guard.push(`${at} sage used as a CSS text color. Use deep-sage.`);
  });
  // a string with bg-sage AND a text color is a fill behind text
  if (/\.tsx?$/.test(f)) {
    for (const m of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/gs)) {
      const cls = m[2].split(/\s+/);
      const hasSage = cls.some((c) => { const u = c.split(":").pop().replace(/^!/, ""); return u === "bg-sage" || u === "from-sage" || u === "to-sage"; });
      if (hasSage && cls.some((c) => parseClass(c)?.kind === "text")) guard.push(`${rel} sage used as a fill behind text: "${m[2].slice(0, 70)}"`);
    }
  }
}
for (const f of ["tailwind.config.js", "index.html", "src/theme.ts"]) {
  if (f !== "index.html" && !LITERAL.test(read(f))) continue;
  if (f === "index.html") continue; // theme-color is checked below
  guard.push(`${f} contains a raw color value`);
}
const html = read("index.html");
const theme = html.match(/name="theme-color"\s+content="(#[0-9A-Fa-f]{6})"/)?.[1]?.toUpperCase();
const mani = JSON.parse(read("public/site.webmanifest"));
const expect = (what, got, tok) => got?.toUpperCase() !== resolve(tok) && guard.push(`${what} is ${got}, tokens say ${resolve(tok)} (${tok})`);
expect("index.html theme-color", theme, "--color-primary");
expect("site.webmanifest theme_color", mani.theme_color, "--color-primary");
expect("site.webmanifest background_color", mani.background_color, "--color-surface");
if (!SAGE) guard.push("tailwind.config.js has no sage key (guard rails cannot run)");

// ---- Report ----
const w = Math.max(...results.map((r) => r.label.length));
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.r.toFixed(2).padStart(5)} (need ${r.need})  ${r.label.padEnd(w)}  ${r.fg} on ${r.bg}`);
console.log(`\n${results.length} unique pairs checked (${scanned} from className strings, ${cssScanned} from index.css rules; ${lightNoBg} light-on-photo/dark-parent strings left to axe).`);
if (guard.length) {
  console.log("\nGuard rail failures:");
  for (const g of guard) console.log("  - " + g);
}
if (failed || guard.length) {
  console.log(`\n${failed} contrast failure(s), ${guard.length} guard rail failure(s).`);
  process.exit(1);
}
console.log("All pairs pass WCAG AA; no stray colors.");
