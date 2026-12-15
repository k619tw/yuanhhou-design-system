# Checks

The rule: when the same mistake happens twice, a machine checks for it from then on. Every machine check below runs on each pull request and each push to `main` (`.github/workflows/checks.yml`), and you can run it locally from the repo root.

## Machine checks
| Command | Fails when | The mistake it stops |
|---|---|---|
| `node tokens/generate.mjs --check` | a generated colour, shape or font file is out of date or edited by hand | generated files copied or edited by hand |
| `node tokens/palette.mjs --check` | a colour pair in `colors.json` is below WCAG AA in any of the six modes, or the primitives are stale | `action/primary` in Dark at 3.80:1 on `background/secondary` |
| `node scripts/check-docs.mjs` | a Markdown file (not `CHANGELOG.md`) names a Swift type or modifier, a CSS variable or a colour token that the code does not have | docs describing Row (iOS) after it was removed, stale theme and accordion text, the demo app's list background modifiers taught as package API |
| `node scripts/check-native-first.mjs` | a public SwiftUI view in the package is named after a control iOS already has, or has no reason in `docs/ios.md` ("Custom because ..." or "a native `X` ..."); a `TextField`, `SecureField` or `TextEditor` (in Swift or in a Swift example in the docs) with no `.accessibilityLabel` | a custom checkbox and radio, text field and accordion on iOS, each later replaced by the native control; every demo field and the portfolio password field had no spoken name once filled, since SwiftUI does not make the title the label (2026-12-15) |
| `node scripts/check-strings.mjs` | an iOS string catalog has a key with no translated Japanese (stale keys and "Don't translate" are skipped), or is not in Xcode's own layout (`--fix` rewrites it) | "%lld selected" shipped in the demo app with no Japanese. Catalogs written in another layout, which Xcode rewrote on every open and which then blocked `git pull`. Web strings are typed, so the build already fails on a gap |
| `npm run build`, `build:lib`, `lint` in `web/` | TypeScript, the library build or oxlint fails | |
| `node scripts/check-package.mjs` in `web/` (after `build:lib`; `npm run check:package` does both) | `lib/index.js` is over 6 KB or `lib/style.css` over 12 KB gzipped; `style.css` imports a remote URL; `fonts.css` differs from `fontHrefs()`; the web icon list (`dsIconNames`) differs from `DSIcon` on iOS; or `Button` alone bundles to more than 1 KB | `style.css` loading all of Material Symbols (1.4 MB) through a render-blocking `@import`, and a top-level `forwardRef` keeping Link in every bundle (both fixed in 2.0.0). Raise a budget only on purpose, in a pull request that says why |

## Screenshot checks
These run the built demo in a browser instead of reading code. None stores a screenshot in git: every image is made on the runner and kept for 14 days as a workflow artifact.

| Workflow | What it compares | Blocks the merge? |
|---|---|---|
| Visual (`.github/workflows/visual.yml`, `web/scripts/visual.mjs`) | Every demo catalog page in the six modes (Blue, EVA and Cedar, each Light and Dark), the pull request against `main`. Both are built and shot on the same runner, and the Google Fonts files are downloaded once and replayed for both, so fonts and rendering match. Text is shot without hinting and with grey (not subpixel) smoothing, so a glyph's coloured fringe cannot move a pixel between shots | Yes, when a page changed that the pull request does not list (below) |
| Accessibility, in the Visual workflow (`web/scripts/a11y.mjs`) | Not a comparison: axe-core (WCAG 2.2 A and AA, plus axe's best practices) on every demo catalog page in the six modes, and on the Modal page with each modal open. Added after a Radio Group put `aria-required` on its fieldset, which ARIA does not allow, and it shipped. One deliberate exception, narrowed to those elements: the label and helper of a disabled Input (`foreground/disabled`, below 4.5:1), which WCAG 1.4.3 exempts as part of an inactive control. Locally: `cd web && npm run a11y` | Yes, on any violation |
| Figma parity (`.github/workflows/figma-parity.yml`, `web/scripts/figma-parity.mjs`) | The cases on the `Parity` page of DS - Components (one frame per mode) against the same React components at `#/parity` in the demo, case by case: the size, and the share of pixels that differ | No, it is a report. Weekly, on demand (Actions > Figma parity > Run workflow) and on pull requests that change components or tokens |

**List visual changes.** A pull request that changes `web/` or `tokens/` has a `## Visual changes` heading in its description, with one list item per catalog page it changes (`- Button`, `- Image Card`), `- all` for a change that touches every page, such as a token, or `- none`. A page that changed but is not listed fails the Visual check, which catches a change that ripples into a component nobody touched. Editing the description runs the check again. The `visual-report` artifact shows before, after and the difference for every changed page. Locally: `cd web && npm run visual` compares the working tree with `origin/main`.

**Read the Figma parity report.** A case is flagged when its size differs from Figma by more than 1 px, or more than 10% of its pixels differ. Text is drawn a little differently by Figma and Chromium (up to 6.3% of pixels on 2026-12-06), so only a real drift passes 10%: a different padding, height, icon or colour token. A slightly different shade stays under the threshold; colour values are covered by the token checks. The `figma-parity-report` artifact shows Figma, web and the difference side by side. It needs the repository secret `FIGMA_TOKEN`: a Figma personal access token with the scope File content (read), added under Settings > Secrets and variables > Actions. Without it the job only says it was skipped. To add a case, add it to `web/src/showcase/parity.json`, run `node scripts/figma-parity.mjs setup` in `web/`, run the printed script with `use_figma` on DS - Components, and save what it returns as `web/src/showcase/parity-figma.json`.

## Before a release
- **The Tokens library is published.** Figma has no API to publish a library, so publishing stays a click, but it can be checked: run `tokens/export-published.js` with `use_figma` on DS - Components, save the result as `tokens/.published.json` (ignored by git), then `node tokens/check-published.mjs`. It fails, naming each token and mode, when `colors.json` and what apps get from the published library differ. `/release` runs it in its preflight.
- **iOS builds and tests on a Mac.** `xcodebuild` for `ios/` and `xcodebuild test` in `ios/YuanhhouDSKit/` (the token contrast, icon, string and version tests). The cloud and Linux CI cannot run them.

## Checks a person makes
These came up more than once but need judgement, so they are not automated.
- **Native first, before building.** Ask the GM assistant for the native-first verdict before any new component. The script only sees a component once it exists.
- **Figma doc frames.** After a change, sweep every component page's `Component documentation` frame for the old wording. The docs check reads Markdown only.
- **Status colours mean status.** Error, success, warning, info and promote are for state. Decoration (gradients, tags, illustrations) uses the accent colours.
