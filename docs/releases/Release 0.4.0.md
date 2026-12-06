---
type: release
version: "0.4.0"
date: 2026-11-09
bump: minor
summary: "Links arrive on web, iOS and Figma, Dark mode's tint is lighter so it passes contrast on every surface, and the iOS text field can show an error."
components:
  - "[[Link]]"
  - "[[Input]]"
  - "[[Badge]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - release
---

# Release 0.4.0

> Links arrive on web, iOS and Figma, Dark mode's tint is lighter so it passes contrast on every surface, and the iOS text field can show an error.

## What changed

- [[Link]]: web component, native `Link` with `.dsLink` on iOS.
- Lighter `action/primary` in Dark.
- iOS text field Error state.
- Components: [[Link]], [[Input]], [[Badge]]

## Why

- The Dark tint failed 4.5:1 on cards.
- [[ADR-002 Native first on every platform]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#040--2026-11-09)
