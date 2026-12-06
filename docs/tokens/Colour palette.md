---
type: token
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: primitives.css
ios: DSPrimitive
decisions:
  - "[[ADR-006 One colour palette for every brand]]"
tags:
  - token
---

# Colour palette

The one set of colour primitives that every brand, semantic colour and accent aliases. Components never use primitives directly: they use [[Semantic colours]] and [[Accent colours]].

## In Figma

Tokens library, collection `01 Primitives`: `color/<hue>/<50-900>` for eleven hues, plus `color/white`, `color/black` and `color/alpha/white|black/<10-90>`. Primitives are hidden from the property pickers.

## How it is made

`node tokens/palette.mjs` generates the palette in OKLCH with the same relative luminance at each step in every hue, so a step pairing gives the same contrast in any hue. Purple, lime and red carry more chroma (red is the EVA brand and the error red in every brand), gray is a cool near-neutral and sand a warm one.

| Hue | 500 | Used for |
|---|---|---|
| blue | #2C6ECB | Default brand, info |
| teal | #077C7A | accent |
| green | #028132 | success |
| lime | #557A03 | EVA success, accent |
| yellow | #8A6B04 | Cedar warning, accent |
| orange | #B75104 | warning, EVA focus ring and AI gradient start |
| red | #DF0526 | error, EVA brand |
| magenta | #B3478B | Cedar promote, accent |
| purple | #9E33F0 | promote, accent |
| gray | #6E6F73 | neutrals in Default and EVA |
| sand | #7C6D5C | Cedar pages, text and brand |

## In code

| Web | iOS |
|---|---|
| `--yuanhhouColorBlue500` and the rest, in `primitives.css` | `DSPrimitive` |

`node tokens/palette.mjs --write` updates both files; `--check` fails in CI when they are stale or a pair fails AA.

## Rules

- New colours come from these ramps. Never add a brand-specific primitive.
- When the palette changes: change `palette.mjs`, run it (every audited pair must pass), enter the values in `01 Primitives`, then `--write`, export and generate ([tokens/README.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/tokens/README.md)).

## Decisions

- [[ADR-006 One colour palette for every brand]]
- [[ADR-009 EVA is red and black]]: the red hue became more vivid in 1.3.0.
