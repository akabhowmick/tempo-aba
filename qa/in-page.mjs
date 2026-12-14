// Functions that run INSIDE the page (page.evaluate). They must be self-contained: no imports, no closures.

/** Layout checks. Returns [{type, detail}]. */
export function layoutChecks({ touch, stacking }) {
  const issues = [];
  const add = (type, detail) => issues.push({ type, detail });
  const vw = document.documentElement.clientWidth;
  const label = (el) => {
    if (!el || !el.tagName) return "?";
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
    const txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return `<${el.tagName.toLowerCase()}${id}${cls}>${txt ? ` "${txt}"` : ""}`;
  };
  const cs = (el) => getComputedStyle(el);
  const srOnly = (el) => { const r = el.getBoundingClientRect(); return r.width <= 1 && r.height <= 1 && cs(el).overflow !== "visible"; };
  const hiddenChain = (el) => {
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const s = cs(n);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0) return true;
      if (srOnly(n)) return true;
      const p = n.parentElement;
      if (p && p.tagName === "DETAILS" && !p.open && n.tagName !== "SUMMARY") return true; // closed <details> body
    }
    return false;
  };

  // 1. page-level horizontal scroll
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 0.5) add("hscroll", `scrollWidth ${sw} > viewport ${vw}`);

  // 2. text boxes (one entry per text node)
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || ["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName) || hiddenChain(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (rects.length) texts.push({ el, rects });
  }

  // 3. elements that stick out of the viewport (and are not inside something that clips or scrolls them)
  const clippedByAncestor = (el) => {
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const s = cs(n);
      if (s.overflowX !== "visible") return true;
      if (s.position === "fixed") return false;
    }
    return false;
  };
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "BR", "WBR", "PATH", "svg"].includes(el.tagName) || el.closest("svg")) continue;
    const s = cs(el);
    if (s.display === "none" || s.visibility === "hidden" || s.position === "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || srOnly(el)) continue;
    if ((r.right > vw + 1 || r.left < -1) && !clippedByAncestor(el)) add("wider-than-viewport", `${label(el)} spans ${Math.round(r.left)}..${Math.round(r.right)} in a ${vw}px viewport`);
  }
  for (const t of texts) for (const r of t.rects) if (r.right > vw + 1 || r.left < -1) { add("text-outside-viewport", `${label(t.el)} ${Math.round(r.left)}..${Math.round(r.right)} in ${vw}px`); break; }

  // 4. text clipped by an ancestor with overflow hidden/clip, or truncated with an ellipsis
  for (const t of texts) {
    const tb = t.rects.reduce((a, r) => ({ l: Math.min(a.l, r.left), t: Math.min(a.t, r.top), r: Math.max(a.r, r.right), b: Math.max(a.b, r.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
    for (let n = t.el; n && n !== document.documentElement; n = n.parentElement) {
      const s = cs(n);
      if (s.textOverflow === "ellipsis" && n.scrollWidth > n.clientWidth + 1) { add("truncated-text", `${label(n)} ellipsis hides ${n.scrollWidth - n.clientWidth}px`); break; }
      const clips = (v) => v === "hidden" || v === "clip";
      if (clips(s.overflowX) || clips(s.overflowY)) {
        const r = n.getBoundingClientRect();
        const cx = clips(s.overflowX), cy = clips(s.overflowY);
        if ((cx && (tb.l < r.left - 1 || tb.r > r.right + 1)) || (cy && (tb.t < r.top - 1 || tb.b > r.bottom + 1))) {
          add("clipped-text", `${label(t.el)} extends past ${label(n)} (text ${Math.round(tb.l)},${Math.round(tb.t)}-${Math.round(tb.r)},${Math.round(tb.b)} box ${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)})`);
          break;
        }
      }
      if (s.webkitLineClamp && s.webkitLineClamp !== "none" && n.scrollHeight > n.clientHeight + 1) { add("truncated-text", `${label(n)} line-clamp hides text`); break; }
    }
  }

  // 5. text over text. Glyph ink is about 60% of the line box, so each rect is shrunk 20% top and bottom first.
  const inside = (el, sel) => { try { return !!el.closest(sel); } catch { return false; } };
  const layers = stacking.map((s) => s.selector);
  const layerOf = (el) => layers.find((sel) => inside(el, sel)) || null;
  const shrink = (r) => ({ l: r.left, r: r.right, t: r.top + r.height * 0.2, b: r.bottom - r.height * 0.2 });
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.el === b.el) continue;
      const la = layerOf(a.el), lb = layerOf(b.el);
      if (la !== lb) continue; // exactly one side (or two different) floating layers: intentional stacking, allowlisted
      let hit = null;
      for (const ra of a.rects) {
        const A = shrink(ra);
        for (const rb of b.rects) {
          const B = shrink(rb);
          const w = Math.min(A.r, B.r) - Math.max(A.l, B.l), h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
          if (w > 1.5 && h > 1.5) { hit = { w: Math.round(w), h: Math.round(h) }; break; }
        }
        if (hit) break;
      }
      if (hit) add("text-overlap", `${label(a.el)} overlaps ${label(b.el)} by ${hit.w}x${hit.h}px`);
    }
  }

  // 6. header vs the first content below it (at scroll 0)
  const header = document.querySelector("body header");
  const main = document.querySelector("main");
  if (header && main && window.scrollY === 0) {
    const hb = header.getBoundingClientRect().bottom;
    const first = texts.find((t) => main.contains(t.el));
    if (first) {
      const top = Math.min(...first.rects.map((r) => r.top));
      if (top < hb - 0.5) add("header-overlaps-first-content", `header bottom ${Math.round(hb)} > first content ${label(first.el)} top ${Math.round(top)}`);
    }
    // the header's own contents must not overlap each other either (covered by text-overlap) and must fit its box
    const hr = header.getBoundingClientRect();
    for (const t of texts) if (header.contains(t.el) && !inside(t.el, ".dropdown, .mobile-menu")) for (const r of t.rects) if (r.bottom > hr.bottom + 1 || r.top < hr.top - 1) { add("header-content-escapes", `${label(t.el)} outside header box`); break; }
  }

  // 7. target size
  const interactive = [...document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])')];
  for (const el of interactive) {
    if (el.disabled || hiddenChain(el)) continue;
    const s = cs(el);
    let r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // inline exception: a link in the middle of a sentence
    const parent = el.parentElement;
    const others = parent ? [...parent.childNodes].filter((c) => c !== el).map((c) => c.textContent || "").join("").replace(/\s+/g, " ").trim().length : 0;
    const inlineInText = s.display === "inline" && others >= 10;
    if (inlineInText) continue;
    // a card link that wraps a photo and text is measured as the whole card
    const min = r.width < 24 || r.height < 24 ? 24 : touch ? 44 : 0;
    if (min && (r.width < min - 0.5 || r.height < min - 0.5)) add(min === 24 ? "target-below-24" : "target-below-44", `${label(el)} is ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  return issues;
}

/** Floating Chat button vs footer text at the end of the page. */
export function fabClear() {
  const fab = document.querySelector('#chat-fab');
  if (!fab) return [];
  window.scrollTo(0, document.documentElement.scrollHeight);
  const fr = fab.getBoundingClientRect();
  const issues = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim() || fab.contains(n.parentElement)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      const w = Math.min(r.right, fr.right) - Math.max(r.left, fr.left), h = Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top);
      if (w > 1 && h > 1) { issues.push({ type: "fab-covers-text", detail: `Chat button covers "${n.nodeValue.trim().slice(0, 40)}" at the end of the page` }); break; }
    }
  }
  const links = [...document.querySelectorAll("a[href], button")].filter((el) => el !== fab);
  for (const el of links) {
    const r = el.getBoundingClientRect();
    const w = Math.min(r.right, fr.right) - Math.max(r.left, fr.left), h = Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top);
    if (r.width && w > 1 && h > 1) issues.push({ type: "fab-covers-control", detail: `Chat button covers ${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" at the end of the page` });
  }
  window.scrollTo(0, 0);
  return issues;
}

/** Document semantics. Returns [{type, detail}] plus facts for cross-page checks. */
export function semanticChecks() {
  const issues = [];
  const add = (type, detail) => issues.push({ type, detail });
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden" && (r.width > 0 || r.height > 0); };
  if (!document.documentElement.lang) add("html-lang", "missing lang on <html>");
  if (!document.title.trim()) add("title", "empty <title>");
  const h1s = [...document.querySelectorAll("h1")].filter(vis);
  if (h1s.length !== 1) add("h1-count", `${h1s.length} visible <h1>`);
  let prev = 0;
  for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    if (!vis(h)) continue;
    const lvl = +h.tagName[1];
    if (prev && lvl > prev + 1) add("heading-skip", `h${prev} then h${lvl} "${h.textContent.trim().slice(0, 40)}"`);
    prev = lvl;
  }
  const count = (sel) => document.querySelectorAll(sel).length;
  const banners = [...document.querySelectorAll('header, [role="banner"]')].filter((h) => !h.closest("article, section, aside, main, nav"));
  if (banners.length !== 1) add("landmark-banner", `${banners.length} banner landmarks`);
  if (count("main, [role=main]") !== 1) add("landmark-main", `${count("main, [role=main]")} main landmarks`);
  const footers = [...document.querySelectorAll('footer, [role="contentinfo"]')].filter((h) => !h.closest("article, section, aside, main, nav"));
  if (footers.length !== 1) add("landmark-contentinfo", `${footers.length} contentinfo landmarks`);
  const navs = [...document.querySelectorAll('nav, [role="navigation"]')];
  const names = navs.map((n) => (n.getAttribute("aria-label") || (n.getAttribute("aria-labelledby") && document.getElementById(n.getAttribute("aria-labelledby"))?.textContent) || "").trim());
  names.forEach((nm, i) => { if (!nm) add("nav-label", `<nav> #${i + 1} has no accessible name`); });
  const dup = names.filter((n, i) => n && names.indexOf(n) !== i);
  if (dup.length) add("nav-label-unique", `duplicate nav names: ${[...new Set(dup)].join(", ")}`);
  for (const img of document.images) if (!img.hasAttribute("alt")) add("img-alt", `<img ${img.getAttribute("src")}> has no alt attribute`);
  for (const img of document.images) {
    if (!img.getAttribute("width") || !img.getAttribute("height")) add("img-dimensions", `<img ${(img.getAttribute("src") || "").slice(-40)}> lacks width/height`);
  }
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
  const desc = document.querySelector('meta[name="description"]')?.getAttribute("content");
  const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content") || "";
  const dupTitles = document.querySelectorAll("title").length;
  if (dupTitles !== 1) add("title-count", `${dupTitles} <title> elements`);
  const cs = getComputedStyle(document.documentElement);
  if (!/light|dark/.test(cs.colorScheme)) add("color-scheme", `color-scheme is "${cs.colorScheme}"`);
  for (const a of document.querySelectorAll('a[target="_blank"]')) {
    const name = (a.getAttribute("aria-label") || a.textContent || "").toLowerCase();
    if (!/new (tab|window)/.test(name)) add("new-tab-not-announced", `link to ${a.getAttribute("href")} opens a new tab without saying so`);
    if (!/noopener/.test(a.rel)) add("noopener", `target=_blank link to ${a.getAttribute("href")} lacks rel=noopener`);
  }
  // form fields: label + error association
  for (const f of document.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea")) {
    const id = f.id;
    const labelled = f.getAttribute("aria-label") || f.getAttribute("aria-labelledby") || (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) || f.closest("label");
    if (!labelled) add("field-label", `${f.tagName.toLowerCase()}[name=${f.name}] has no label`);
    if (f.getAttribute("aria-invalid") === "true") {
      const d = f.getAttribute("aria-describedby");
      const target = d && d.split(/\s+/).map((x) => document.getElementById(x)).find(Boolean);
      if (!target || !target.textContent.trim()) add("field-error-link", `invalid ${f.name || f.id} has no aria-describedby error text`);
    }
  }
  // accessible name of every link / button
  const vague = ["click here", "here", "read more", "more", "learn more", "link", "this", "view", "details", "read", "visit website"];
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
  for (const a of document.querySelectorAll("a[href], button")) {
    if (!vis(a) && !a.matches(".sr-only")) continue;
    const n = name(a);
    if (!n && !a.querySelector("img[alt]:not([alt=''])")) add("empty-name", `${a.tagName.toLowerCase()} ${a.getAttribute("href") || ""} has no accessible name`);
    else if (vague.includes(n)) add("vague-link-text", `"${n}" links to ${a.getAttribute("href") || "(button)"}`);
  }
  return { issues, facts: { title: document.title, canonical, desc, robots } };
}
