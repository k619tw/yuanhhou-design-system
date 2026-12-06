---
type: token
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: shape.css (generated)
ios: DSShape
decisions:
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - token
---

# Brand shape

The semantic corner radii, which change with the brand and match in Light and Dark.

## In Figma

Tokens library, `02 Semantics`: `radius/control`, `card`, `dialog`, `sheet` and `pill`, with a value per mode.

| | control | card | dialog | sheet | pill |
|---|---|---|---|---|---|
| Default (round) | 12 | 16 | 16 | 24 | capsule |
| EVA (sharp) | 0 | 0 | 0 | 0 | 0 |
| Cedar (soft) | 8 | 12 | 12 | 16 | 10 |

Who binds what: Button, Badge and Segmented Control (Web) use `radius/pill`; Icon Button and Input (Web) `radius/control`; Card and Image Card `radius/card`; Modal (Web) `radius/dialog`.

## In code

| Web | iOS |
|---|---|
| `--radius-control`, `--radius-card`, `--radius-dialog`, `--radius-sheet`, `--radius-pill` per `data-theme`, in `shape.css` | `@Environment(\.dsShape)`, set by `.dsTheme(_:)`, drawn with `DSCornerShape(radius:)` |

## Rules

- A component whose corners should follow the brand binds to these, not to the radius scale in [[Spacing and sizes]].
- Native iOS controls keep Apple's corners in every brand. Checkbox, Radio, Toggle and the Timeline marker keep their own geometry.

## Decisions

- [[ADR-004 Corners follow the brand]]
