---
type: release
version: "0.8.0"
date: 2026-11-21
bump: minor
summary: "New Segmented Control for picking one of a few short options, on web and in Figma; iOS keeps the native control."
components:
  - "[[Segmented Control]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - release
---

# Release 0.8.0

> New Segmented Control for picking one of a few short options, on web and in Figma; iOS keeps the native control.

## What changed

- Web `SegmentedControl` built on native radios.
- iOS keeps `Picker` with `.pickerStyle(.segmented)`.
- Components: [[Segmented Control]]

## Why

- Native first: iOS already has the control.
- [[ADR-002 Native first on every platform]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#080--2026-11-21)
