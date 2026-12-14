// Runs inside the page (page.evaluate). Visible text as a word list, screen-reader-only text separately,
// and every <img> alt. Decorative elements (display:none / visibility:hidden / 1px clipped) are not "visible".
export const EXTRACT = () => {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "svg"]);
  const words = [];
  const sr = [];
  const walk = (node, inSr) => {
    if (node.nodeType === 3) {
      const t = node.nodeValue.replace(/\s+/g, " ").trim();
      if (t) (inSr ? sr : words).push(...t.split(" "));
      return;
    }
    if (node.nodeType !== 1 || SKIP.has(node.tagName)) return;
    const cs = getComputedStyle(node);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const r = node.getBoundingClientRect();
    const clipped = r.width <= 1 && r.height <= 1 && cs.overflow === "hidden";
    for (const c of node.childNodes) walk(c, inSr || clipped);
  };
  walk(document.body, false);
  const alts = [...document.images].map((i) => i.getAttribute("alt") ?? "(none)");
  return { words, sr, alts, title: document.title };
};
