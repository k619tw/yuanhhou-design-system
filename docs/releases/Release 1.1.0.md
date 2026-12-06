---
type: release
version: "1.1.0"
date: 2026-11-27
bump: minor
summary: "New Card, Timeline and Description List, and Image Card becomes a link card, on web, iOS and in Figma."
components:
  - "[[Card]]"
  - "[[Timeline]]"
  - "[[Description List]]"
  - "[[Image Card]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - release
---

# Release 1.1.0

> New Card, Timeline and Description List, and Image Card becomes a link card, on web, iOS and in Figma.

## What changed

- [[Card]] in Material 3's three styles, with a pressed state when it is one link.
- [[Timeline]] with an optional fill.
- [[Description List]]: `<dl>` on web, the native `LabeledContent` on iOS.
- [[Image Card]] gains Style, Size, any media ratio, several badges and a link row.
- Components: [[Card]], [[Timeline]], [[Description List]], [[Image Card]]

## Why

- They came from a 2026-11-27 audit of the portfolio's custom UI against the library: the pieces that belonged in the kit moved into it.
- [[ADR-002 Native first on every platform]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#110--2026-11-27)
