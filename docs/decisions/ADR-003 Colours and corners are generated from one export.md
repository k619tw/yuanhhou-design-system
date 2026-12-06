---
type: decision
status: accepted
date: 2026-11-03
release: "[[Release 0.1.0]]"
affects:
  - "[[Semantic colours]]"
  - "[[Accent colours]]"
  - "[[Brand shape]]"
  - "[[Theme fonts]]"
supersedes:
tags:
  - decision
---

# ADR-003 Colours and corners are generated from one export

## Context

Copying hex values into CSS and Swift by hand is how two platforms drift apart. Colours are also the part of the system that changes most often, across six modes.

## Decision

The Tokens library (collection `02 Semantics`) is exported once with `tokens/export-figma.js` into `tokens/colors.json`, and `node tokens/generate.mjs` writes the colour, corner and font files for both platforms. Nobody edits the generated files by hand, and no component uses a hardcoded colour.

## Consequences

- A missing colour is added in Figma first, the library is published, then exported and generated.
- `node tokens/generate.mjs --check` fails in CI when a generated file is out of date or was edited by hand.
- The scope grew with the system: colours from 0.1.0, the brand corners from 0.5.0 ([[ADR-004 Corners follow the brand]]), the web fonts per theme from 1.3.0 ([[ADR-008 Theme fonts on web, system font on iOS]]).
- The Dimension scale, typography and the spacing primitives are still copied by hand (`DSDimension.swift`, `DSPrimitive.swift`), a known gap.

## Where it lives

- [tokens/README.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/tokens/README.md) and the token pipeline in [[workflow]].
