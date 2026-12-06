---
type: decision
status: accepted
date: 2026-12-05
release: "[[Release 1.3.0]]"
affects:
  - "[[Semantic colours]]"
  - "[[List Section (iOS)]]"
supersedes:
tags:
  - decision
---

# ADR-011 Grouped lists use Apple's grouped backgrounds

## Context

An inset grouped `List` or `Form` on iOS puts lighter rows on a darker page in Light mode. The page and card colours (`background/primary` and `background/secondary`) run the other way in Default and Cedar Light, so grouped lists did not look like the system's.

## Decision

Two colours for grouped lists only: `background/grouped-primary` for the page and `background/grouped-secondary` for the rows, the same pair as Apple's `systemGroupedBackground` and `secondarySystemGroupedBackground`. The page sits one step below the rows in every theme and mode.

## Consequences

- iOS `List` and `Form` follow the HIG look in every brand; `List Section (iOS)` in Figma uses the pair.
- Pages and the cards on them keep `background/primary` and `background/secondary`.

## Where it lives

- [[Semantic colours]], Grouped lists in [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md).
