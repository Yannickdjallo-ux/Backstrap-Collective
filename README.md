# Backstrap Collective — Shopify theme

The storefront theme for Backstrap Collective, built on Shopify's
[Skeleton theme](https://github.com/Shopify/skeleton-theme) with **Tailwind CSS 4** and
**TypeScript** web components. No framework runs in the browser: Shopify renders Liquid, and
the theme ships one compiled stylesheet and a few small ES modules.

The build brief (v1.1, kept outside this public repo) is the source of truth for copy, behaviour
and data. Figma is the source of truth for visuals. The rules that matter day to day are
summarised in `AGENTS.md`.

---

## Getting started

You need Node 22 or newer.

```bash
npm install
npm run dev
```

`npm run dev` starts three things side by side:

1. Tailwind, watching `src/styles` and all Liquid files, writing `assets/app.css`
2. esbuild, watching `src/scripts`, writing `assets/*.js`
3. `shopify theme dev`, which uploads the theme to a temporary development theme on
   `iqapn1-dd.myshopify.com` and gives you a local preview URL with hot reload

The first time, the Shopify CLI opens a browser window and asks you to log in to the store.
The store is set in `shopify.theme.toml`.

Before you commit, run:

```bash
npm run build   # production CSS and JS into assets/
npm run check   # types, lint and formatting
```

---

## Project structure

```
.
├── assets/          Files Shopify serves: compiled app.css and *.js, fonts
├── blocks/          Theme blocks: container, header, footer, dialog
├── config/          Theme settings
├── layout/          theme.liquid (document shell), password.liquid
├── locales/         UI text: en.default.json, nl.json
├── snippets/        Reusable Liquid: button, icon-*, image, meta-tags
├── templates/       One Liquid file per page type
│
├── src/             Source code. Never uploaded to Shopify.
│   ├── styles/
│   │   ├── app.css          Tailwind entry: imports everything below
│   │   ├── tokens.css       Design tokens (colours, type, spacing, radius, breakpoints)
│   │   ├── fonts.css        @font-face rules
│   │   ├── base.css         Body, focus ring, reduced motion
│   │   ├── components.css   type-* text styles, button, page-container, links
│   │   └── dialog.css       Drawer, modal and full-screen dialog styles
│   └── scripts/
│       ├── theme.ts         Entry loaded on every page
│       ├── components/      Custom elements (modal-dialog)
│       └── lib/             Small helpers (focus trap, scroll lock)
│
├── scripts/         Build scripts: build-js.mjs, build-icons.mjs, icons.json
├── docs/            Font licences
└── AGENTS.md        Rules for AI agents and humans editing this theme
```

---

## What lives where

| What you want to change                          | Where to edit                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| **A colour, font size, spacing or radius token** | `src/styles/tokens.css`                                            |
| **A text style** (Display, H1, Mono/Label, …)    | `src/styles/components.css`, the `type-*` classes                  |
| **How all buttons look**                         | `src/styles/components.css`, the `.button` classes                 |
| **Button markup and options**                    | `snippets/button.liquid`                                           |
| **Drawers and modals**                           | `blocks/dialog.liquid`, `src/styles/dialog.css`, `modal-dialog.ts` |
| **Header or footer**                             | `blocks/header.liquid`, `blocks/footer.liquid`                     |
| **The page shell** (head, skip link, main)       | `layout/theme.liquid`                                              |
| **A page's layout**                              | `templates/<page type>.liquid`                                     |
| **UI text** (button labels, messages)            | `locales/en.default.json` and `locales/nl.json`                    |
| **The order cut-off time (16:20)**               | `shipping.cutoff_time` in the locale files, nowhere else           |
| **An icon**                                      | `scripts/icons.json`, then `npm run icons`                         |

Never edit `assets/app.css` or `assets/*.js` by hand, and not in Shopify's online code editor
either. They are compiled, and the next build overwrites them.

---

## How to update styling

### 1. Tokens (`src/styles/tokens.css`)

Tokens follow the Figma variable names, with `/` replaced by `-`. Semantic colours become
utility classes:

- `bg-surface-sunken`, `bg-surface-inverse`, `bg-action-primary-bg`
- `text-text-primary`, `text-text-brand`, `text-price-sale`
- `border-border-subtle`, `border-border-strong`

The doubled word (`text-text-…`) is intended; it keeps the Figma names. Spacing utilities are in
pixels from our own scale: `p-16` is 16px, `gap-24` is 24px. Radius is `rounded-xs` to
`rounded-xl` plus `rounded-pill`.

Type sizes and layout values change per breakpoint through CSS variables, so `type-h1` or
`px-(--layout-page-margin)` is responsive without extra classes.

### 2. Tailwind classes in Liquid

For one-off layout, add utilities in the snippet or template. Use `md:` for tablet (768px and
up) and `lg:` for desktop (1200px and up); mobile is the base.

Two rules keep this working:

- **Write complete class names.** Tailwind only finds classes that appear as whole words in
  the source. `class="button--{{ style }}"` won't work; map the variant with `case` instead,
  as `snippets/button.liquid` does.
- **No arbitrary values** like `text-[13px]` or `bg-[#f00]`. If Figma doesn't match a token,
  flag it.

### 3. Component classes

A pattern used in three or more places gets a class in `src/styles/components.css` (text
styles, buttons, the page container). Everything else stays as utilities.

---

## Style guide page

`templates/page.styleguide.liquid` shows every token, text style, button state, icon and
dialog variant. To see it: in the Shopify admin, create a page, pick the **styleguide**
template for it, and open it in the theme preview. Leave that page hidden; it only exists for
review.

---

## Icons

Icons are [Phosphor](https://phosphoricons.com), inlined as SVG snippets
(`snippets/icon-<name>.liquid`). They inherit the text colour and are hidden from screen
readers; when an icon carries meaning, put text next to it in a `<span class="sr-only">`.

To add one, add a line to `scripts/icons.json` and run `npm run icons`.

---

## Fonts

Both fonts are self-hosted in `assets/` with `font-display: swap`.

- **IBM Plex Mono** (400, 500) is included. Licence: SIL OFL 1.1, in `docs/licenses/`.
- **Cabinet Grotesk** (400, 500, 700) still has to be added. Download it from
  [Fontshare](https://www.fontshare.com/fonts/cabinet-grotesk), check the licence in the
  download, and put these three files in `assets/`:
  `CabinetGrotesk-Regular.woff2`, `CabinetGrotesk-Medium.woff2`, `CabinetGrotesk-Bold.woff2`.
  Then switch on the preload lines in `snippets/font-preloads.liquid`.

---

## Languages

English is the main language (`locales/en.default.json`). `locales/nl.json` has the same keys
with English text for now, so the Dutch storefront works; replace the values when the Dutch
translations are ready. Theme editor labels are in `locales/en.default.schema.json`.

---

## Tech stack

- **Shopify Skeleton** (block-first Liquid, no JSON templates)
- **Tailwind CSS 4** (CSS-first config, compiled with `@tailwindcss/cli`)
- **TypeScript**, bundled with **esbuild** into plain ES modules
- **Theme Check**, **ESLint** and **Prettier** (with the Liquid plugin)

## Useful links

- [Skeleton theme](https://github.com/Shopify/skeleton-theme) and its guide in `AGENTS.md`
- [Shopify theme docs](https://shopify.dev/docs/storefronts/themes)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Liquid reference](https://shopify.dev/docs/api/liquid)

## Licence

The Skeleton theme files this theme started from are © Shopify Inc. under the licence in
`LICENSE.md`.
