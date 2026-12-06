---
type: decision
status: accepted
date: 2026-12-05
release: "[[Release 1.3.0]]"
affects:
  - "[[EVA theme]]"
  - "[[Colour palette]]"
  - "[[Semantic colours]]"
supersedes:
tags:
  - decision
---

# ADR-009 EVA is red and black

## Context

EVA was purple and lime until 1.3.0. The theme was moved to red and black, which means its brand colour is the same red the system uses for errors.

## Decision

EVA is red and black: a blush page (red 50) with white cards in Light, a maroon page (red 900) with red 800 cards in Dark, red 500 (`#DF0526`) for brand fills and an orange focus ring. EVA's brand and error share one red, and the palette's red hue became more vivid for every theme (no separate crimson hue).

## Consequences

- Colour can no longer tell an error from a brand control in EVA, so an error always carries its icon and message, and destructive actions rely on their label and icon.
- The focus ring is orange (500 in Light, 300 in Dark) so it stands out from the red brand.
- In EVA Dark the red accent fills match the page and cards, so a red accent tag shows only its text and border ([[known-gaps]]).
- Each red step kept its luminance, so no contrast ratio changed.

## Where it lives

- [[EVA theme]], Themes in [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md).
