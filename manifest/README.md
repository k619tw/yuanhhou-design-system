# Component manifests

One JSON file per component, for people, agents and tools such as a screen builder. A manifest holds what a tool needs to use the component and the guidance a person follows, in one place:

- **Figma:** the node id, variant count, every component property (type, options, default) and the description in four parts: Use, Not for, Rules, Accessibility.
- **Web:** the React component, the element it renders, and every prop it adds (type, values, default, required, the Figma property it maps to).
- **iOS:** the SwiftUI code, and a note where it needs a wrapper.
- **Examples:** element trees (`{ type, props, children }`), so a tool can render or insert one without parsing JSX.
- **Guidance:** When to use, Do, Don't and Accessibility, word for word as in `docs/components.md`.

`schema.json` describes the shape. This is a pilot with Button, Badge and Image Card; the other components are still written by hand in `docs/components.md`.

## What it writes and checks
`node scripts/manifest.mjs` (from the repo root) writes, for each manifest:

- the component's When to use, Properties, Do, Don't and Accessibility in `docs/components.md`;
- `web/src/manifest.check.tsx`, which `npm run build` type-checks: each prop the component adds is in the manifest and nothing else, each enum has exactly the manifest's values, optional and required match, and every example compiles.

It also checks each default against the component's source, and each example's props and icon names. `--check` fails when a written file is out of date or a manifest is wrong; CI runs it on every pull request.

## Changing a component
Edit its manifest, not the sections it writes. Then:

1. `node scripts/manifest.mjs` to rewrite the docs and the type check.
2. `node scripts/manifest.mjs --figma-apply` prints a `use_figma` script that sets the Figma description and docs link from the manifest. Run it on DS - Components.
3. `node scripts/manifest.mjs --figma-script` prints a read-only `use_figma` script. Run it, save what it returns as `manifest/.figma.json` (ignored by git), then `node scripts/manifest.mjs --figma manifest/.figma.json`. It fails when Figma's properties, options, defaults, variant count, description or docs link differ from the manifest, or a variant has a description of its own.
4. Update the `Component documentation` frame on the component's Figma page so it matches `docs/components.md`.

## Adding a component
Copy the closest manifest, fill it from Figma (read with `--figma-script` after adding the node id) and from the component's source, and copy the guidance bullets from `docs/components.md`. Run the steps above: the type check shows any prop the manifest missed.
