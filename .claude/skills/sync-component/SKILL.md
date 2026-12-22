---
name: sync-component
description: Sync one design-system component (or the tokens) between Figma, React (web/) and SwiftUI (ios/), then validate and report. Use when the user changes a component in Figma, changes it in code, or says "sync Button", "apply this Figma change to iOS and web", "/sync-component".
argument-hint: "<Component name | tokens> [figma|code]"
---

# sync-component

One command, same steps for both platforms. `$ARGUMENTS` is a component name (`Button`, `Icon Button`, `Checkbox`...) or `tokens`, optionally followed by the direction: `figma` (Figma changed, update code; the default) or `code` (code changed, update Figma).

Everything is in this repo: React in `web/`, SwiftUI in `ios/`, shared docs in `docs/` and the root. Paths below are relative to the repo root. Figma files: components `GLymoPHNnAmM4irCifF2Ei`, Tokens library `5iR1wP3qoTT4uD6d20ekVv`. Read the root `CLAUDE.md` and `design-system-rules.md` first if you have not this session: they hold the rules and the color-pairing table.

## 1. Read Figma
- The person's change is what counts, not Figma or the code on its own. With `figma`, the change is in the component read here. With `code`, read the code change first, then read Figma here to see what it lacks.
- Load the `figma-use` skill, call `create_session` for the file, then read with `use_figma` (read-only). Never run two `use_figma` calls at once.
- Component set node ids are in `docs/components.md`. Read variants, properties, bound variables, text styles, sizes. For `tokens`, run `tokens/export-figma.js` on the Tokens file and save the result as `tokens/colors.json`, then run `node tokens/generate.mjs` (never edit the generated color files); read the `Dimension` collection for spacing, radius and sizes.
- Do not trust the markdown over Figma or the code. If a screenshot call drops the connection, rely on the structural read instead.

## 2. Diff against code
- Web: `web/src/components/<Name>/` (`.tsx`, `.css`), exported from `web/src/components/index.ts` (the `@yuanhhou/ds` package), `web/src/styles/tokens.css`, `web/src/styles/primitives.css`, the generated `web/src/styles/colors.css`, the demo page in `web/src/showcase/` (listed in `pages.ts`).
- iOS: the `YuanhhouDSKit` package, `ios/YuanhhouDSKit/Sources/YuanhhouDSKit/Tokens/*` and `.../Components/*` (anything the app uses must be `public`; the package's own strings go in its `Resources/Localizable.xcstrings`), plus the demo pages in `ios/YuanhhouDS/Showcase/`. Both catalogs list components in alphabetical order; a new component gets a page in each, in that order.
- List every difference (values, variants, states, token names). If code changed instead (`code` direction), list what Figma lacks.

## 3. Apply to both platforms
- Colors, spacing and radius come from tokens only: no hex, no raw spacing that has a token. If a token is missing, add it to the Tokens library, tell the user to publish it, confirm with `tokens/check-published.mjs` (`tokens/README.md`), and only then add the CSS variable and Swift value.
- **Native first (hard rule):** before creating a component on any platform, look for the OS-level control (SwiftUI and the HIG, Material 3, semantic HTML). If one exists, do not build a component for that platform: use the native control styled with tokens (`ButtonStyle`, `ToggleStyle`, `.tint`), and show it instead: a token-bound `<Component> (iOS)` in Figma copied from the Apple iOS kit (rows inside `List Section (iOS)`), a demo in the app's iOS System catalog, and a row in `docs/ios.md`. Build a custom view only when none exists, and say why in `docs/ios.md`. iOS has no checkbox or radio control: iOS always uses `Toggle`, `Picker` and checkmark rows.
- **Platform suffix in Figma:** no suffix = shared; `(Web)` = web only; `(iOS)` = native iOS control with tokens. Keep the suffix when renaming or adding components, and use it to pick components when generating screens (iOS: no-suffix and `(iOS)`; web: no-suffix and `(Web)`).
- Every UI string goes into both languages: `web/src/i18n/messages.ts` (`en` and `ja`) and `ios/YuanhhouDS/Localizable.xcstrings`.
- Code direction: change the Figma component the same way (variants, bound variables), keeping Title Case property names and instance swap (not slots) for icons. Library token changes need the user to publish the Tokens library and accept the update in DS - Components before they can be verified there.

## 4. Update docs and Figma frames
- Every component has a manifest in `manifest/` (`manifest/README.md`). Change its properties, props, examples, description and its When to use, Do, Don't and Accessibility there, then run `node scripts/manifest.mjs`, which rewrites those lists and the Properties tables in `docs/components.md` and the type check. Edit the rest of the section (anatomy, layout, color tokens, code mapping, iOS notes) in `docs/components.md` by hand. Update `design-system-rules.md` if a rule or token pairing changed, and the row in `docs/ios.md`.
- Set the Figma descriptions and docs links: run the script `node scripts/manifest.mjs --figma-apply` prints with `use_figma` on DS - Components. Figma's agent and Dev Mode read them. Variants carry no description of their own.
- Update the `Component documentation` frame on the component's Figma page: `node scripts/manifest.mjs --figma-frames <Page>` prints a script that rewrites its When to use, Do, Don't, Accessibility and Properties from the manifest. Change any other section of the frame by hand so it matches the markdown. Do not rename that frame. This is part of the change, not a follow-up: the work is not done until the frame matches.
- Rebuild the Figma library guidelines: `node scripts/figma-guidelines.mjs`, then upload each changed file to DS - Components with the Figma MCP `update_library_guidelines` (read `latest` first for the version token; patches for small changes). Each component has its own file (`component-<anchor>.md`), so a change to one component uploads one small file; delete a file Figma still has for a removed component. They go live when the user publishes the library.
- **Sweep for the same statement everywhere.** A rule or fact rarely lives in one place. For every sentence you changed (a mode list, a token, a "which icon" rule, a size), search for its old wording in all markdown files (`git ls-files '*.md'`) and in the `Component documentation` frame of **every** component page, not just the one you edited (read-only `use_figma`, one page per call, filter the frame's text with a regex of the old words), and in the component descriptions. Fix each hit in the markdown and in Figma. Changes to tokens, themes, shared rules or icons touch many pages.

## 5. Validate
- Docs: repeat the sweep with the old wording and confirm nothing stale is left in the markdown files, any Figma doc frame or any component description.
- Rule checks from the repo root: `node scripts/check-docs.mjs`, `node scripts/check-native-first.mjs`, `node scripts/check-strings.mjs` and `node scripts/manifest.mjs --check` (see `docs/checks.md`). They also run in CI on the pull request.
- Figma matches the manifests: run the script `node scripts/manifest.mjs --figma-script --hash` prints, save the result as `manifest/.figma.json` and run `node scripts/manifest.mjs --figma manifest/.figma.json`. It fails when a component's properties, defaults, variant count, description or docs link, or a doc frame's guidance or Properties, differ from the manifest.
- Web: `npm run build`, `npm run build:lib` and `npm run lint` in `web/`; check the demo in the browser when the change is visual. `npm run visual` in `web/` lists every catalog page that changed against `origin/main`, in all eight modes: put those pages in the pull request under `## Visual changes`.
- A component in `web/src/showcase/parity.json` changed: read the Figma parity report on the pull request (`docs/checks.md`).
- iOS: in `ios/`, `xcodebuild -project YuanhhouDS.xcodeproj -scheme YuanhhouDS -destination 'generic/platform=iOS Simulator' -derivedDataPath <temp dir> build`. Then `xcodebuild test -scheme YuanhhouDSKit -destination 'platform=iOS Simulator,name=iPhone 17'` in `ios/YuanhhouDSKit/` (token contrast, icons, strings). Without a Mac, the iOS workflow on the pull request runs both. Run in the simulator if the user wants to see it.
- Colors changed: re-check contrast across all eight modes (text 4.5:1, borders and control outlines 3:1) and run `node tokens/palette.mjs` (the AA audit of every mode) and `node tokens/generate.mjs --check`, which fails if `colors.css` or `DSColor+Tokens.swift` no longer match `tokens/colors.json`.
- Anything you could not check (no screenshot, no simulator run) goes in the report.

## 6. Report
Summarize in a short list: what changed in Figma, React, SwiftUI and the docs; what matched, what drifted and was fixed; which Figma doc frames were checked and which were not; what was not verified. Commit on a branch and open a pull request once validation passes. Its description lists the demo pages that change under `## Visual changes` (`- none` when nothing should look different). The Checks and Visual workflows run on it, and it merges to `main` once they pass. A change to both platforms is one pull request. Publishing (npm, tag) happens only through `/release`, and the Figma libraries stay with the user.
