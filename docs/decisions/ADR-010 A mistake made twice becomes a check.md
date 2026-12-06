---
type: decision
status: accepted
date: 2026-11-26
release:
affects:
  - "[[checks]]"
supersedes:
tags:
  - decision
---

# ADR-010 A mistake made twice becomes a check

## Context

The same misses kept coming back: docs describing things that were gone, custom iOS controls later replaced by native ones, iOS strings shipped without Japanese.

## Decision

When the same mistake happens twice, a machine checks for it from then on. Mistakes that need judgement go on a checklist instead. The checks run on every pull request and every push to `main`.

## Consequences

- `scripts/check-docs.mjs` (docs name only real Swift API, CSS variables and colour tokens, and that includes this vault), `check-native-first.mjs` and `check-strings.mjs`, plus the token checks and the web build, run in `.github/workflows/checks.yml`.
- A new repeat mistake is added to these scripts in the same pull request that fixes it, not as a new tool.
- A deliberate trade-off is documented and the check narrowed, never switched off.

## Where it lives

- [[checks]].
