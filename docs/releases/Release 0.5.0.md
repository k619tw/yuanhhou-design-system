---
type: release
version: "0.5.0"
date: 2026-11-12
bump: minor
summary: "Corners now follow the brand on web, iOS and in Figma: Default stays round, EVA is sharp and Heritage Luxury is soft."
components:
  - "[[Button]]"
  - "[[Badge]]"
  - "[[Icon Button]]"
  - "[[Image Card]]"
  - "[[Input]]"
decisions:
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - release
---

# Release 0.5.0

> Corners now follow the brand on web, iOS and in Figma: Default stays round, EVA is sharp and Heritage Luxury is soft.

## What changed

- Semantic radii per brand ([[Brand shape]]).
- iOS reads them from `@Environment(\.dsShape)`; the fixed `DSRadius` brand values are deprecated.
- Components: [[Button]], [[Badge]], [[Icon Button]], [[Image Card]], [[Input]]

## Why

- Before 0.5.0 every brand had the same corners; only colour changed.
- [[ADR-004 Corners follow the brand]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#050--2026-11-12)
