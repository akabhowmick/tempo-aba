/** @type {import('tailwindcss').Config} */
// Colors are REPLACED, not extended: the stock Tailwind palette (green-700, red-600, ...) does not
// exist here, so an old color class can't sneak back in. Every name maps to a variable in
// src/tokens.css, which is the only place hex values live.
const v = (name) => `var(--color-${name})`;

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",

      // Palette
      sage: v("sage"),
      "deep-sage": v("deep-sage"),
      "soft-green": v("soft-green"),
      "warm-ivory": v("warm-ivory"),
      "dark-gray": v("dark-gray"),

      // Neutrals and status
      white: v("white"),
      black: v("black"), // tempo-aba only (see the TEMPO ABA ONLY block in tokens.css)
      "deep-sage-dark": v("deep-sage-dark"),
      "gray-muted": v("gray-muted"),
      error: v("error"),
      success: v("success"),

      // Semantic aliases
      text: v("text"),
      "text-muted": v("text-muted"),
      heading: v("heading"),
      link: v("link"),
      "link-hover": v("link-hover"),
      primary: v("primary"),
      "primary-hover": v("primary-hover"),
      "on-primary": v("on-primary"),
      surface: v("surface"),
      "surface-alt": v("surface-alt"),
      card: v("card"),
      focus: v("focus"),
      "focus-on-dark": v("focus-on-dark"),
      "input-border": v("input-border"),
      "on-dark": v("on-dark"),
      "on-dark-soft": v("on-dark-soft"),
      "on-dark-heading": v("on-dark-heading"),
      divider: v("divider"),
      "divider-faint": v("divider-faint"),
      "divider-on-dark": v("divider-on-dark"),
      // tempo-aba only (see the TEMPO ABA ONLY block in tokens.css)
      overlay: v("overlay"),
      "overlay-strong": v("overlay-strong"),
      scrim: v("scrim"),
    },
    extend: {
      borderColor: { DEFAULT: "var(--color-divider)" },
      boxShadow: {
        DEFAULT: "var(--shadow-soft)",
        sm: "var(--shadow-soft)",
        md: "var(--shadow)",
        lg: "var(--shadow)",
        xl: "var(--shadow-lift)",
      },
    },
  },
  plugins: [],
}
