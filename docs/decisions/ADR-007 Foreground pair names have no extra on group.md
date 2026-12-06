---
type: decision
status: accepted
date: 2026-11-23
release:
affects:
  - "[[Semantic colours]]"
  - "[[Accent colours]]"
supersedes:
tags:
  - decision
---

# ADR-007 Foreground pair names have no extra "on" group

## Context

A foreground that is designed for one surface needs the surface in its name. An extra `on/` folder in the Figma variable names added a level to every status group in the variables panel without adding meaning.

## Decision

Foreground pair tokens are named `foreground/<role>/on-<surface>`: for example `foreground/brand/on-primary`, `foreground/error/on-secondary` and `foreground/accent/on-bolder`. Inverted foregrounds are `foreground/inverted-primary` and `inverted-secondary`, to match `background/inverted-primary` and `inverted-secondary`.

## Consequences

- Groups in the Figma variables panel stay flat and readable.
- The slash and the hyphen map to the same code names, so the CSS variables (`--color-foreground-brand-on-primary`) and Swift names (`DSColor.foregroundBrandOnPrimary`) did not change.
- When adding a pair token, use `on-<surface>` as the last part of the name, never an `on/` group.

## Where it lives

- The colour pairing table in [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md) and [[Semantic colours]].
