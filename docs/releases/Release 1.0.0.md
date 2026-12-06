---
type: release
version: "1.0.0"
date: 2026-11-23
bump: major
summary: "One colour palette for every brand: Default, EVA, Cedar and the accent colours now all use the same eleven hues, and the Default brand blue is the new blue 500."
components: []
decisions:
  - "[[ADR-006 One colour palette for every brand]]"
tags:
  - release
---

# Release 1.0.0

> One colour palette for every brand: Default, EVA, Cedar and the accent colours now all use the same eleven hues, and the Default brand blue is the new blue 500.

## What changed

- One primitive palette, `color/<hue>/<50-900>` for eleven hues ([[Colour palette]]). The brand and accent ramps are removed.
- Default brand blue `#2C6ECB`.
- Every pair still passes AA in all six modes.

## Why

- A big step change, so a major version even though components did not change.
- [[ADR-006 One colour palette for every brand]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#100--2026-11-23)
