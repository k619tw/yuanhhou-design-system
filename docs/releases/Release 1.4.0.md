---
type: release
version: "1.4.0"
date: 2026-12-05
bump: minor
summary: "All web text now follows the theme's font, not only headings, and the AI gradient keeps text contrast in EVA Light."
components:
  - "[[Accordion]]"
  - "[[Button]]"
  - "[[Input]]"
decisions:
  - "[[ADR-008 Theme fonts on web, system font on iOS]]"
tags:
  - release
---

# Release 1.4.0

> All web text now follows the theme's font, not only headings, and the AI gradient keeps text contrast in EVA Light.

## What changed

- Text fonts per theme in the Tokens library (`font/family/text`, `text-ja` and the text weights), used by Headline, Body, Button and Caption on Web. See [[Theme fonts]].
- Web: `--typography-font-family` changes per theme; every stack ends in `--typography-font-family-system`.
- EVA Light AI gradient start is orange 500, so both stops keep 4.5:1. The audit now checks the AI gradient (1,290 pairs).
- Components: [[Accordion]], [[Button]], [[Input]]

## Why

- Decided on 2026-12-05: all web text follows the theme font, not only headings. iOS keeps SF Pro.
- [[ADR-008 Theme fonts on web, system font on iOS]]

Full notes: [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md#140--2026-12-05)
