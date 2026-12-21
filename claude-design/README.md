# Claude Design

The design system also lives in Claude Design, as a Design System artifact in the owner's claude.ai account, so a PM
can prototype with the real components. It is a copy built from this repository: the tokens, the component bundle,
its types and the docs. Every release re-syncs it before the release commit is pushed to `main`, and `synced.json`
records what it holds.

## The check

`node scripts/check-claude-design.mjs` fails when `synced.json` names another version than `web/package.json`, or
another `tokens/colors.json` than the repository's. The release workflow (`.github/workflows/release.yml`) runs it
before it tags and publishes, so a release cannot go out with Claude Design behind. Pull requests do not run it:
between releases Claude Design stays on the last release.

## Re-sync

In a Claude session that has the claude-artifacts tools (`read_file`, `publish_files`). The scripts rebuild the
artifact's files byte for byte, so a byte compare with the live copy shows only real changes. Write the output under
`/home/user` (publish_files does not read `/tmp`).

1. In `web/`: `npm ci && npm run build:lib`.
2. In `claude-design/`: `npm i --no-save esbuild@0.28.2 react@18.3.1 react-dom@18.3.1` (its `node_modules` is ignored).
3. Read the live `project/` files you will change (`read_file`), into `<out>` as they are.
4. `node claude-design/bundle.mjs <out>/components/bundle.js`
5. `python3 -I claude-design/strip_css.py web/lib/style.css <out>/tokens.json <version> <out>/components/bundle.css`.
   It removes every value `tokens.json` declares, keeps the EVA and Cedar corner radii, and adds each brand's fonts
   from `web/src/components/displayFonts.ts`.
6. `python3 -I claude-design/dts.py web/lib/types <out>/components/index.d.ts`
7. `python3 -I claude-design/docs.py . <out>`: each section of `docs/components.md` becomes a component README (links
   stripped, imports from `@yuanhhou/ds`); `docs/ios.md`, `docs/known-gaps.md`, `design-system-rules.md`,
   `docs/workflow.md` and `CHANGELOG.md` go under `docs/`.
8. `tokens.json`: its `meta` (version, date) and, when tokens changed, the colour themes from
   `web/src/styles/colors.css` (one per `data-theme`) and the dimensions from `tokens.css` and `shape.css`; keep the
   usage notes. A new brand also needs its type family and the README's theme list.
9. Check a preview: `node claude-design/preview-check.cjs <out> Button /tmp/button.png mono-light` (needs
   `playwright`, which the cloud sessions have).
10. Byte-compare with the live files and publish only the changed ones with `publish_files`; `design-system.json`
    last, with `lastChange` set.
11. `node scripts/check-claude-design.mjs --record` and commit `claude-design/synced.json` with the release.
