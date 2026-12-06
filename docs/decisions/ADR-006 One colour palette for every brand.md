---
type: decision
status: accepted
date: 2026-11-23
release: "[[Release 1.0.0]]"
affects:
  - "[[Colour palette]]"
  - "[[Semantic colours]]"
  - "[[Accent colours]]"
  - "[[Default theme]]"
  - "[[EVA theme]]"
  - "[[Cedar theme]]"
supersedes:
tags:
  - decision
---

# ADR-006 One colour palette for every brand

## Context

Until 0.9.0 each brand had its own ramps (neutral, EVA purple and lime, seven Cedar families) and the accents had ramps of their own. The goal was one primitive set instead of brand ramps plus accent ramps.

## Decision

One primitive palette for everything: eleven hues (`color/<hue>/<50-900>`: blue, teal, green, lime, yellow, orange, red, magenta, purple, gray, sand), plus white, black and alpha. `tokens/palette.mjs` generates it in OKLCH with the same relative luminance at each step in every hue. Every brand colour, semantic colour and accent aliases it; there are no brand-specific ramps. The Default brand blue is blue 500, `#2C6ECB`.

## Alternatives considered

- Keep a ramp per brand plus accent ramps, as before 1.0.0.

## Consequences

- A step pairing gives the same contrast in any hue, so one accent mapping passes for all ten hues.
- New colours come from the shared ramps. Never add a brand-specific primitive again.
- It was a breaking change, so it shipped as 1.0.0. The CSS variables and `DSPrimitive` constants of the old ramps were removed; components were unaffected because they only use semantic colours.

## Where it lives

- [[Colour palette]], `node tokens/palette.mjs --check` in [[checks]].
