// Everything the QA suite is allowed to vary, and the only exceptions it allows. Nothing here relaxes a
// threshold: each allowlist entry names the thing, why it is intentional, and where it is checked instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const WIDTHS = [320, 360, 375, 390, 414, 600, 768, 820, 1024, 1280, 1440, 1920];
export const HEIGHT_FOR = (w) => (w < 600 ? 800 : w < 1024 ? 1000 : 900);
export const LANDSCAPE_PHONE = { width: 667, height: 375 };
/** At or below this width we treat the device as touch-first and enforce 44x44 (24x24 is the floor everywhere). */
export const TOUCH_MAX_WIDTH = 1024;
export const SITE = "https://tempoaba.com";
export const CLS_LIMIT = 0.02;
export const ENGINES = ["chromium", "webkit"];

/** Routes: every prerendered page in dist (sitemap routes plus noindex ones), plus a URL that must 404. */
export const routesFromDist = () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".html") ? [path.join(dir, e.name)] : []);
  const dist = path.join(ROOT, "dist");
  const pages = walk(dist).map((f) => "/" + path.relative(dist, f).replace(/\.html$/, "").replace(/index$/, ""))
    .map((r) => (r.length > 1 ? r.replace(/\/$/, "") : r))
    .filter((r) => r !== "/404");
  return [...new Set(pages)].sort();
};
export const NOT_FOUND_URL = "/this-page-does-not-exist";

/**
 * Text that is allowed to sit on top of other text. Each entry is a selector for the floating thing.
 * A pair is skipped only when exactly one side is inside the selector; text inside the same popover is still checked.
 */
export const STACKING_ALLOWLIST = [
  { selector: '#chat-fab', reason: "Fixed Chat launcher floats over the page by design. Checked separately: at scroll end it must not cover any footer text (stage: fab-clear)." },
  { selector: "#support-chat-dialog", reason: "Modal dialog is a layer above the page by design; its own contents are checked against each other." },
  { selector: ".dropdown", reason: "Desktop submenu popover opens over the page by design; its items are checked against each other." },
  { selector: ".mobile-menu", reason: "Mobile menu panel opens over the page by design; its items are checked against each other." },
];

/** Interactive elements exempt from the 44px target size (WCAG 2.5.8 inline exception: link sits inside a sentence). */
export const INLINE_TARGET_NOTE = "A link or button that is display:inline and shares a block with at least 10 other characters of text is exempt from 44px; it must still be at least 24px tall where the line box allows (WCAG 2.5.8 inline exception).";

/** Words that make a link name meaningless on their own. */
export const VAGUE_LINK_NAMES = ["click here", "here", "read more", "more", "learn more", "link", "this", "view", "details", "read", "visit website"];
