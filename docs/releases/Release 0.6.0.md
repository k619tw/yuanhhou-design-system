---
type: release
version: "0.6.0"
date: 2026-11-12
bump: minor
summary: "A Modal for web, built on the native dialog, and a scrim token for the backdrop behind it."
components:
  - "[[Modal]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - release
---

# Release 0.6.0

> A Modal for web, built on the native dialog, and a scrim token for the backdrop behind it.

## What changed

- Web `Modal` on the native `<dialog>`.
- `background/scrim` for the backdrop.
- iOS keeps the native sheet, alert and confirmation dialog.
- Components: [[Modal]]

## Why

- Native first on both platforms: `<dialog>` on the web, the sheet on iOS.
- [[ADR-002 Native first on every platform]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#060--2026-11-12)
