---
type: release
version: "0.6.1"
date: 2026-11-12
bump: patch
summary: "Modal can now start with focus in a field, such as a password."
components:
  - "[[Modal]]"
decisions: []
tags:
  - release
---

# Release 0.6.1

> Modal can now start with focus in a field, such as a password.

## What changed

- `data-autofocus` puts focus in a field when the modal opens.
- Components: [[Modal]]

## Why

- React's `autoFocus` runs before the dialog opens, so the browser dropped it.

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#061--2026-11-12)
