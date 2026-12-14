# TEMPO brand, "TEMPO direction"

Shared by **tempo-aba** and **tempo-academy**. The client chose this direction from
https://wjb127.mycafe24.com/tempo/. Both sites must look the same, so the contract is one file:

- `src/tokens.css` is **byte-for-byte identical** in both repos above its `SITE-SPECIFIC` marker.
  Anything only one site needs goes in the marked block at the bottom.
- `npm run check:contrast` prints a sha256 of the shared part. The two sites must print the same value.
- Change a value in `tokens.css` and nowhere else. Components use `var(--*)` (aba maps them to Tailwind
  keys in `tailwind.config.js`; the stock Tailwind palette is switched off).

## Colors

| Token | Hex | Role |
|---|---|---|
| `--color-page` | `#FBF8F2` | Page background. Header on inner pages (94% + 8px blur). |
| `--color-ink` | `#26302D` | Body text and headings. |
| `--color-warm-ivory` | `#F5EDE0` | Alternate sections, subpage intro band, open mobile menu, dropdowns. |
| `--color-soft-green` | `#DCE9DF` | Alternate sections. |
| `--color-forest` | `#23413B` | Dark anchor: footer, hero tint base, **one** brand band. |
| `--color-deep-sage` | `#3F6B63` | Buttons (white text), links, accents (eyebrows, numbers, icons), focus ring on light surfaces. |
| `--color-deep-sage-dark` | `#335750` | Hover for deep-sage fills and links. Darker, never lighter. |
| `--color-sage` | `#568B82` | **Decoration only**: borders, dividers, illustration fills. Never text, never a button fill (white on it is 3.9:1). |
| `--color-error` | `#B3261E` | Errors. Always with a warning icon and message text. |
| `--color-success` | alias of deep-sage | Success text and icons. |
| `--color-gray-muted` | `#5A5A5A` | Secondary text on light surfaces. |

Hairlines (`--color-hairline` 16% ink, `--color-hairline-strong` 42%, `--color-hairline-on-dark` 24% ivory)
are decorative. Nothing that carries text may be built from them.

## Page rhythm

Sections alternate **page, ivory, soft-green**. Dark forest appears only in the hero, **one brand band**
per page, and the footer, and never two forest blocks next to each other. Home: hero, page, forest band,
ivory, soft-green, footer. Inner pages: ivory intro band, then alternating light sections, footer.

Section padding is 80px on phones and 144px from 768px (`--section-pad`, `--section-pad-md`).
Numbered section labels (`01 ── Services`) are small tracked text with an italic Cormorant numeral.
Hairline 1px borders and dividers at low opacity separate rows. All corners are square (`--radius: 0`).

## Type

Self-hosted through npm (`@fontsource/*`), no Google CDN, no jsDelivr:

- Headings: **Cormorant Garamond**, regular weight only (italic for eyebrows and numerals).
- Body: **Pretendard Variable** (`@fontsource-variable/pretendard`, dynamic subset: Latin plus Korean).
- Both stacks start with a metric-matched local fallback (`Cormorant Garamond Fallback`, `Pretendard Fallback`: `size-adjust` and ascent/descent overrides from `node scripts/font-metrics.mjs`), so the font swap moves nothing. `font-display: swap`. Header.tsx preloads the two above-the-fold files (Cormorant latin 400, Pretendard latin slice).
- Korean fallback for headings: **Gowun Batang**.

| Role | Desktop | Phone | Token |
|---|---|---|---|
| Hero H1 | 76px | 44px | `--fs-hero` |
| Subpage H1 (intro band) | 64px | 40px | `--fs-h1` |
| Section title | 48px | 30px | `--fs-h2` |
| Card title | 26px | 21px | `--fs-h3` |
| Body | 17px | 17px | `--fs-body` |
| Nav link | 15px | 15px | `--fs-small` |

## Components

- **Buttons** (`.btn`): square, 1px border, min height 52px (42px in the header). Primary is a deep-sage fill
  with white text. Secondary is outlined: 1px deep-sage border and text, fills deep-sage on hover. On forest
  or over the hero photo the primary gets a 1px ivory edge and the outline turns white. Sage is never a fill.
- **Wordmark** (header and footer): the square logo mark (40px, white tile, 36px on phones) followed by the name in Cormorant regular, as on tempo-academy. The link carries the accessible name; the image is decorative. `white-space: nowrap`, font size `clamp(1.125rem, 0.75rem + 1.9vw, 1.5rem)` (18px at 320). "TEMPO ABA" plus the mark is about 140px wide at 320, so the full name always fits beside the menu button and there is no shortened fallback. A longer name (tempo-academy) must either fit the same way or drop to mark plus a shortened visible name below the width where it stops fitting; never wrap.
- **Header height** (`--header-height`, tokens.css): 68px phone, 84px from 768px, in rem, used as a minimum (`min-height`), never a fixed height. Header.tsx writes the rendered height to `--header-height-live`; `--header-clearance` is the larger of the two. The home hero floats under the header, so `.hero` has `padding-top: calc(var(--header-clearance) + var(--space-header-gap))`. No component positions itself below the header by eye (no `pt-40`). `html { scroll-padding-top: var(--header-clearance) }` keeps focused elements clear of the sticky bar (WCAG 2.4.11). Inner pages have an in-flow sticky header, so their first section needs no extra padding.
- **Header switch**: desktop nav vs hamburger is a container query on the header (`@container header (min-width: 64em)`), not a viewport media query, so larger text or a larger root font size gets the hamburger sooner instead of an overlapping nav.
- **Header**: inner pages are sticky, page color at 94% with an 8px backdrop blur, ink links at 15px, a 1px
  bottom border at 16% ink, and an outlined deep-sage contact button. On home it is absolute and transparent
  over the hero photo with white links and a white outlined contact button. With the mobile menu open it is
  solid ivory with ink text on every page.
- **Subpage intro band** (`.page-intro`): ivory, small breadcrumb, italic Cormorant eyebrow in deep-sage, then the H1.
- **Footer**: forest, ivory headings and links. Every footer text color is solid and at least as bright as
  white at 82%. No opacity or dimming on labels.
- **Forms**: white fields, 1px deep-sage border, errors in `--color-error` with an icon and message.
- **Focus**: 2px ring, 2px offset, deep-sage on light surfaces, ivory on forest.

## Accessibility rules (enforced)

- Buttons: deep-sage or forest fill with white text. 6.0:1 and up.
- Hero and nav text over photos sit under a forest overlay (`--overlay-hero`, tempo-aba only) that gives white
  text 4.5:1 for body text and 3:1 for large text at every sampled point, desktop and mobile.
- All other text pairs 4.5:1; large text, focus rings, input borders and button edges 3:1.

`npm run check:contrast` fails on: any pair under its threshold; footer text dimmer than white at 82% or using
opacity; a hero pixel under the limit at 720 to 1080px (desktop) or 667 to 932px (mobile) hero heights; sage used
as text, link, accent or button color; a raw color value outside `tokens.css`; a stock Tailwind palette class;
a CDN font; `theme-color` or `site.webmanifest` out of sync with the tokens.

`npm run check:axe` (needs `npm run build` and `npx vite preview --port 4173`) runs axe on every route at 1280
and 390 wide, plus the open dropdown and mobile menu, both forms with validation errors, and the chat dialog.
White text on photos is measured pixel by pixel on the rendered page.

## Checks

| Command | What it proves |
|---|---|
| `npm run check:contrast` | every token pair, footer floor, hero overlay math over the photo files, and (second half) the pixels a real browser renders behind every hero and header text box at 12 widths, landscape phone and extra hero heights |
| `npm run check:content` | visible text and image alt on every route match production; anything else must be in `qa/content-allowlist.json` (approved only) |
| `npm run qa` | Playwright: every route x 12 widths + landscape x Chromium/WebKit x stress modes (200% zoom, 24px and 32px root font, WCAG 1.4.12 text spacing, 320@400% reflow, web fonts blocked, forced colors, prefers-contrast) x states (menu open/closed, dropdowns, form errors, chat); keyboard pass; semantics; links; axe; SEO |
| `npm run qa:screenshots` | `/qa-screenshots` and a contact sheet |

Accessibility CSS: `@media (forced-colors: active)` drops the hero photo for Canvas and makes borders carry buttons;
`@media (prefers-contrast: more)` turns hairlines into ink. Floating controls (skip link, Chat) use a two-tone ring
(`.ring-halo`) so the focus ring keeps 3:1 over any background.

## tempo-aba only (below the marker in `tokens.css`)

`--color-black` (only mixed to transparent), `--color-scrim` (behind dialogs) and `--overlay-hero` (the hero
tint). The overlay percentages may be tuned; the color may not.
