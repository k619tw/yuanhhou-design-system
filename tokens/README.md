# tokens

One source for the theme tokens of both platforms, so web and iOS cannot drift apart: the semantic colors, the corner radii that follow the brand and the brand fonts for text and headings (web).

| File | What |
|---|---|
| `colors.json` | The Figma Tokens library, collection `02 Semantics`, in the eight modes (Light, Dark, EVA Light, EVA Dark, Cedar Light, Cedar Dark, Mono Light, Mono Dark): every color as hex `RRGGBB` or `RRGGBBAA`, every `radius/*` in points, and every `font/*` (text and heading font families and weights) as the Figma name |
| `export-figma.js` | Read-only Figma Plugin API script that produces `colors.json` |
| `export-published.js`, `check-published.mjs` | Is the library published? `export-published.js` (read-only, run on DS - Components) reads what apps get from the published library and is saved as `.published.json` (ignored by git); `node tokens/check-published.mjs` fails when it differs from `colors.json` |
| `palette.mjs` | The one colour palette every brand, semantic and accent colour aliases: eleven hues (`color/<hue>/<50-900>`) at the same relative luminance per step, plus white, black and alpha. `node tokens/palette.mjs` prints it and the WCAG AA audit of `colors.json` (every mode); `--write` updates the colour primitives in `primitives.css` and `DSPrimitive.swift`; `--check` fails when they are out of date or a pair fails |
| `generate.mjs` | Writes `web/src/styles/colors.css`, `web/src/styles/shape.css`, `web/src/styles/display-type.css`, `web/src/components/displayFonts.ts`, `DSColor+Tokens.swift` and `DSShape+Tokens.swift` (in `ios/YuanhhouDSKit/Sources/YuanhhouDSKit/Tokens/`) from `colors.json`. The fonts (`font/*`) are web only: iOS keeps the system font |

## Brand shape
The semantic radii (`radius/control`, `card`, `dialog`, `sheet`, `pill`) have a value per mode, so each brand has its own corners: Default and Mono are round, EVA is sharp (0), Cedar is soft. Light and Dark of one brand match. On web they are CSS variables per `data-theme`; on iOS, `@Environment(\.dsShape)` returns them for the current `DSTheme`. `radius/none` is 0 everywhere and stays with the Dimension scale.

## Heading fonts
`font/family/text` and `font/weight/text-regular|emphasized` set the font of body text and the text styles (Headline, Body, Button, Caption) per brand, as `--typography-font-family` and the weights of each style; `font/family/display` and `font/weight/display-regular|emphasized` do the same for the heading styles (Large Title, Title 1-3) as `--typography-font-family-display`. The `-ja` families and weights apply to Japanese (`lang="ja"`). `display-type.css` sets the CSS variables per `data-theme`, each stack ending in `--typography-font-family-system` (tokens.css), and `displayFonts.ts` builds each brand's Google Fonts link (families in the system stack or in the text font link, `textFontHref` in `web/src/components/fonts.ts`, such as Figtree, are skipped). iOS keeps the system font in every brand.

## When the colors, radii or fonts change in Figma
1. Publish the Tokens library (Assets > Libraries > Publish in the Tokens file) and accept the update in DS - Components.
2. Run `export-figma.js` on the Tokens file (`5iR1wP3qoTT4uD6d20ekVv`) with the Figma MCP `use_figma` tool, and save the returned JSON as `colors.json`.
3. Run `node tokens/generate.mjs` from the repo root, then build both platforms.
4. Confirm step 1: run `export-published.js` with `use_figma` on DS - Components (`GLymoPHNnAmM4irCifF2Ei`), save the result as `tokens/.published.json`, and run `node tokens/check-published.mjs`. It lists every token and mode the published library does not have yet.

`node tokens/generate.mjs --check` exits with an error when any generated file is out of date, for CI, and `node tokens/palette.mjs --check` does the same for the colour primitives and the contrast audit. The Dimension scale, typography and the spacing, radius and opacity primitives are still copied by hand (`tokens.css`, `primitives.css`, `DSDimension.swift`, `DSPrimitive.swift`).

## When the palette changes
1. Change `tokens/palette.mjs` and run it: every audited pair must still pass.
2. Enter the new values in `01 Primitives` of the Tokens file (a `use_figma` script can set them), and re-point any semantic alias that should move.
3. Run `node tokens/palette.mjs --write`, then export and generate as above.
