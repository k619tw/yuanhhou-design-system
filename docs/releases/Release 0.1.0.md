---
type: release
version: "0.1.0"
date: 2026-11-03
bump: minor
summary: "The first release: the design system ships as two packages generated from one Figma source."
components:
  - "[[Accordion]]"
  - "[[Badge]]"
  - "[[Button]]"
  - "[[Checkbox]]"
  - "[[Icon Button]]"
  - "[[Image Card]]"
  - "[[Input]]"
  - "[[Radio]]"
  - "[[Toggle]]"
  - "[[Utility Icon]]"
decisions:
  - "[[ADR-001 Figma is the source of truth]]"
  - "[[ADR-002 Native first on every platform]]"
  - "[[ADR-003 Colours and corners are generated from one export]]"
tags:
  - release
---

# Release 0.1.0

> The first release: the design system ships as two packages generated from one Figma source.

## What changed

- Nine components and 30 Utility Icons; on iOS, Accordion, Input, Toggle, Checkbox and Radio use native controls styled with tokens.
- Six colour modes: Default, EVA and Heritage Luxury, each in Light and Dark.
- `tokens/colors.json` and `generate.mjs` for both platforms.
- Components: [[Accordion]], [[Badge]], [[Button]], [[Checkbox]], [[Icon Button]], [[Image Card]], [[Input]], [[Radio]], [[Toggle]], [[Utility Icon]]

## Why

- See the three founding decisions.
- [[ADR-001 Figma is the source of truth]]
- [[ADR-002 Native first on every platform]]
- [[ADR-003 Colours and corners are generated from one export]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#010--2026-11-03)
