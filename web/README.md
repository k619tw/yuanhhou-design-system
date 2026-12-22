# web

React + TypeScript + Vite implementation of the design system, published on npm as `@yuanhhou/ds`. See the [root README](../README.md) for the whole project.

```bash
npm install
npm run dev        # demo catalog at http://localhost:5173 (one page per foundation and component)
npm run build      # type-check and build the demo
npm run build:lib  # build the package into lib/ (index.js, style.css, fonts.js, fonts.css, types)
npm run lint       # oxlint
```

Components are in `src/components/`, tokens in `src/styles/` (`primitives.css`, `tokens.css`, and `colors.css`, which is generated from `../tokens/colors.json`), English and Japanese strings for the demo in `src/i18n/`.

## Using the package in an app
```bash
npm install @yuanhhou/ds
```
```ts
// vite.config.ts: the text font and the icon font as <link> tags in index.html (see Fonts below)
import { fontHrefs } from '@yuanhhou/ds/fonts'

const dsFonts = {
  name: 'ds-fonts',
  transformIndexHtml: () =>
    fontHrefs().map((href) => ({ tag: 'link', attrs: { rel: 'stylesheet', href }, injectTo: 'head-prepend' as const })),
}
export default defineConfig({ plugins: [dsFonts, react()] })
```
```tsx
import { applyTheme, Button } from '@yuanhhou/ds'
import '@yuanhhou/ds/style.css'

applyTheme() // once when the app starts; or applyTheme('eva'), applyTheme('cedar')

<Button variant="primary">Save</Button>
```
`applyTheme` sets the brand and follows the device's Light or Dark setting, like `.dsTheme(_:)` on iOS. To force one mode, set `data-theme` on `<html>` instead: `light`, `dark`, `eva-light`, `eva-dark`, `cedar-light`, `cedar-dark`, `mono-light`, `mono-dark`.

React 19 is a peer dependency.

### Fonts
`style.css` loads no web fonts: an `@import` in a style sheet holds back the first paint, and the whole icon font is 1.4 MB. Load them yourself, in one of three ways:
- **Best:** put the links in your HTML, as in the Vite example above. `@yuanhhou/ds/fonts` (no React, safe in a build script) gives the addresses: `fontHrefs()` returns the text font and the icon font, and `iconFontHref(names)` cuts Material Symbols Rounded to the icons you name (always with the ones the components draw). Leave `names` out for the 36 Utility Icons (`dsIconNames`), about 11 KB. Name every icon your app shows: an icon missing from the cut font shows nothing.
- **At runtime:** add a `<link rel="stylesheet">` for each of `fontHrefs()` when the app starts, as the demo does.
- **Simplest:** `import '@yuanhhou/ds/fonts.css'` after `style.css`. It is the same two fonts through `@import`, so it is slower to first paint.

 EVA, Cedar and Mono use their own fonts for all text, headings included (Noto Serif JP; Cormorant Garamond with BIZ UDPMincho for Japanese; Atkinson Hyperlegible Next, with the system font for Japanese): `applyTheme('eva')` loads them, and if you set `data-theme` yourself, call `loadDisplayFont('eva')` too. Only that brand's fonts load. The heading styles (bare `h1` to `h3` and `.text-large-title`, `.text-title-1` to `-3`) set `--typography-font-family-display`; body text and the other classes set `--typography-font-family`, and the weights per style follow the brand too. Any element with `data-theme` re-applies its theme's text font. An area drawn in another font (a mock of another product) sets both variables on its container.

### Trying kit changes before they are published
Install a packed file: `npm pack` in `web/` builds `lib/` and writes `yuanhhou-ds-<version>.tgz`, then run `npm install path/to/that.tgz` in the app. Or run `npm run build:lib` and then `npm install --install-links ../path/to/web`, which copies the package. Repeat either after each kit change.

**Do not install the folder with a plain `npm install ../path/to/web`.** That links to `web/`, which has its own copy of React. A production build then holds two Reacts, and every component that uses hooks (Image Card, Input, Toggle, Accordion, Checkbox, Radio, Segmented Control and the groups) crashes to a blank page, although `npm run dev` looks fine. If a linked folder is unavoidable, add `resolve: { dedupe: ['react', 'react-dom'] }` to the app's `vite.config.ts`.

### Tokens in your own CSS
Use the same variables as the components. Never hardcode a color, and follow the pairing table in [design-system-rules.md](../design-system-rules.md).

| What | Use |
|---|---|
| Color | `--color-<role>-<name>`, named like the Figma variable: `color/background/primary` is `--color-background-primary` |
| Accent | `--color-<role>-accent-<hue>[-<step>]`: `--color-foreground-accent-purple`, `--color-background-accent-blue-subtle`, `--color-foreground-accent-on-bolder`, and `--color-background-accent-orange-bold` with `--color-foreground-accent-orange-on-bold` for a full-width colored section. Decorative only; the same in every brand |
| Spacing | `--spacing-2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl` (2 to 48) |
| Semantic space | `--space-inset-compact`, `default`, `comfortable`; `--space-gap-tight`, `inline`, `stack`, `section`; `--space-page-mobile`, `desktop` |
| Radius, size, border | `--radius-*`, `--size-icon-*`, `--size-control-*`, `--border-width-*` in `src/styles/tokens.css`; the semantic radii that follow the brand (`--radius-control`, `card`, `dialog`, `sheet`, `pill`) in the generated `src/styles/shape.css` |
| Text | `h1`, `h2`, `h3` and `p` are styled for you. Other elements take a class: `text-body-1`, `text-body-2`, `text-button-1`, `text-button-2`, `text-caption-1`, `text-caption-2`, `text-headline`, `text-large-title`, `text-title-1`, `text-title-2`, `text-title-3`, plus `text-emphasized`. `text-display-1`, `text-display-2` and `text-display-3` are for the first line of a page, a page title and a full-width section's title; their size follows the window |

English and Japanese are up to the app: the package has no text of its own to translate on web, and `src/i18n/` belongs to the demo.
