/** @type {import('tailwindcss').Config} */
// Every color, font and type size comes from src/tokens.css. The stock Tailwind palette is switched
// off on purpose: a class like text-green-700 does nothing, and `npm run check:contrast` fails on it.
const v = (name) => `var(--color-${name})`;

module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
      page: v("page"),
      ink: v("ink"),
      ivory: v("warm-ivory"),
      "soft-green": v("soft-green"),
      forest: v("forest"),
      "deep-sage": v("deep-sage"),
      "deep-sage-dark": v("deep-sage-dark"),
      sage: v("sage"),
      white: v("white"),
      error: v("error"),
      muted: v("text-muted"),
      accent: v("accent"),
      hairline: v("hairline"),
      "hairline-strong": v("hairline-strong"),
      "hairline-dark": v("hairline-on-dark"),
      "on-dark-warm": v("on-dark-warm"),
      scrim: v("scrim"),
    },
    fontFamily: {
      display: "var(--font-display)",
      sans: "var(--font-body)",
    },
    fontSize: {
      hero: ["var(--fs-hero)", { lineHeight: "var(--lh-display)" }],
      h1: ["var(--fs-h1)", { lineHeight: "var(--lh-display)" }],
      h2: ["var(--fs-h2)", { lineHeight: "var(--lh-heading)" }],
      h3: ["var(--fs-h3)", { lineHeight: "var(--lh-heading)" }],
      h4: ["var(--fs-h4)", { lineHeight: "var(--lh-heading)" }],
      lead: ["var(--fs-lead)", { lineHeight: "1.7" }],
      body: ["var(--fs-body)", { lineHeight: "var(--lh-body)" }],
      small: ["var(--fs-small)", { lineHeight: "1.65" }],
      caption: ["var(--fs-caption)", { lineHeight: "1.5" }],
    },
    borderRadius: { none: "0", DEFAULT: "0", full: "9999px" },
    extend: {
      maxWidth: { wrap: "var(--wrap)" },
      boxShadow: { menu: "var(--shadow-menu)", lift: "var(--shadow-lift)" },
      letterSpacing: { label: "var(--tracking-label)", eyebrow: "var(--tracking-eyebrow)" },
    },
  },
  plugins: [],
};
