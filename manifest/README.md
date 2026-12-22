# Component manifests

One JSON file per section of `docs/components.md`, for people, agents and tools such as a screen builder. A manifest holds what a tool needs to use the component and the guidance a person follows, in one place:

- **Figma:** the node id, variant count, every component property (type, options, default) and the description: Use, Not for, Properties, States, Rules, Tokens and Accessibility, as each component needs.
- **Web:** the React component, the element it renders, and every prop it adds (type, values, default, required, the Figma property it maps to).
- **iOS:** the SwiftUI code, and a note where it needs a wrapper.
- **Examples:** element trees (`{ type, props, children }`), so a tool can render or insert one without parsing JSX. A handler is `{ "$event": "onClose" }`; `Fragment` groups children without an element.
- **Guidance:** When to use, Do, Don't and Accessibility, word for word as in `docs/components.md`.

A section often documents more than one Figma component. The manifest's main component is the one the section is named for; the others are its `parts`, each with its own Figma node, properties and description:

- the parts of a web component (`Checkbox Group (Web)`, `_Segment (Web)`, `_Description Item`, `_Timeline Item/Medium`);
- the native iOS control shown on the same page (`Toggle (iOS)`, `Input (iOS)`, `Picker (iOS)`), which has `ios` and no `web`.

A part with `"docs": "table"` gets its own Properties table in the docs, under its name. `figma.same` lists other Figma components that share a part's description (`_Timeline Item/Large`). `figma.family` describes a set of components with one description each, filled in per member: the 31 `Utility Icon/<name>` sets, with each icon's Swift case and SF Symbol read from `DSIcon.swift`. `schema.json` describes the shape.

## What it writes and checks
`node scripts/manifest.mjs` (from the repo root) writes, for each manifest:

- the section's When to use, Properties, Do, Don't and Accessibility in `docs/components.md`. The rest of the section (anatomy, layout, color tokens, code mapping, the iOS notes) is written by hand;
- `web/src/manifest.check.tsx`, which `npm run build` type-checks: each prop the component adds is in the manifest and nothing else, each enum has exactly the manifest's values, optional and required match, and every example compiles.

It also checks each default against the component's source, and each example's props and icon names. `--check` fails when a written file is out of date or a manifest is wrong; CI runs it on every pull request.

## Changing a component
Edit its manifest, not the lists and tables it writes. Then:

1. `node scripts/manifest.mjs` to rewrite the docs and the type check.
2. `node scripts/manifest.mjs --figma-apply` prints a `use_figma` script that sets every Figma description and docs link from the manifests. Run it on DS - Components.
3. `node scripts/manifest.mjs --figma-frames <Page>` prints a `use_figma` script that rewrites the When to use, Do, Don't, Accessibility and Properties sections of that page's `Component documentation` frame (several pages: `Toggle,Input`; none: every page). It works on each of the frame layouts in the file: sections found by their title, lists of text bullets or of marker-and-text rows, tables of text cells or of cell frames. Update the frame's other sections by hand.
4. `node scripts/manifest.mjs --figma-script --hash` prints a read-only `use_figma` script. Run it, save what it returns as `manifest/.figma.json` (ignored by git), then `node scripts/manifest.mjs --figma manifest/.figma.json`. It fails when Figma's properties, options, defaults, variant counts, descriptions, docs links or doc frames differ from the manifests, or a variant has a description of its own. With `--hash` the reader returns hashes of the long texts, small enough to copy; without it, the texts themselves, which show where they differ.

## Adding a component
Copy the closest manifest, fill it from Figma (read with `--figma-script` after adding the node id) and from the component's source, and copy the guidance bullets from `docs/components.md`. Run the steps above: the type check shows any prop the manifest missed.
