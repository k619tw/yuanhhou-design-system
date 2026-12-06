---
type: decision
status: accepted
date: 2026-11-12
release: "[[Release 0.5.0]]"
affects:
  - "[[Brand shape]]"
  - "[[Button]]"
  - "[[Icon Button]]"
  - "[[Badge]]"
  - "[[Card]]"
  - "[[Image Card]]"
  - "[[Input]]"
  - "[[Segmented Control]]"
  - "[[Modal]]"
supersedes:
tags:
  - decision
---

# ADR-004 Corners follow the brand

## Context

Until 0.5.0 every brand had the same corners, and only colour changed between brands. Shape is a brand signal too, but it must not break native controls.

## Decision

The semantic radii (`radius/control`, `card`, `dialog`, `sheet` and `pill`) have a value per brand mode: Default is round, EVA is sharp (0) and Cedar is soft. Light and Dark of one brand match. Components whose corners should change with the brand bind to these, not to the radius scale.

## Alternatives considered

- One corner scale for every brand, as before 0.5.0.

## Consequences

- On iOS, `@Environment(\.dsShape)` returns the brand's radii and `DSCornerShape` draws them; `DSRadius.control` and the other fixed radii are deprecated.
- The HIG's capsule buttons describe the system styles. A custom `ButtonStyle` is where a brand shows, so a square EVA button is allowed.
- Native iOS controls (text field rows, Toggle, segmented `Picker`, list sections, sheets) keep Apple's corners in every brand. Checkbox, Radio, Toggle (Web) and the Timeline marker keep their own geometry.

## Where it lives

- [[Brand shape]], [[ios#Brand shape]], [[known-gaps]].
