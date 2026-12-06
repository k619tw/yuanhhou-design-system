---
type: release
version: "0.2.0"
date: 2026-11-06
bump: minor
summary: "The iOS package can now be installed from Git on iOS 17 and later, with accessibility fixes and an updated Accordion chevron."
components:
  - "[[Button]]"
  - "[[Badge]]"
  - "[[Accordion]]"
  - "[[Icon Button]]"
decisions: []
tags:
  - release
---

# Release 0.2.0

> The iOS package can now be installed from Git on iOS 17 and later, with accessibility fixes and an updated Accordion chevron.

## What changed

- YuanhhouDSKit by Git URL, iOS 17 or later.
- `.dsTheme(_:)` at the root replaces the old tint modifier.
- Small buttons get a 44 pt hit target; text wraps at large sizes.
- Components: [[Button]], [[Badge]], [[Accordion]], [[Icon Button]]

## Why

- Installing by Git URL needed a public API and a lower minimum version: iOS 17, down from iOS 27.

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#020--2026-11-06)
