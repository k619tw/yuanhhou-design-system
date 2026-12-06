---
type: token
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: colors.css (generated)
ios: DSColor
decisions:
  - "[[ADR-005 Accent colours stay apart from status colours]]"
tags:
  - token
---

# Accent colours

Decorative colours with no meaning: categories, tags, avatars, illustrations, charts and gradients. Status stays with the status roles in [[Semantic colours]].

## In Figma

`02 Semantics`, ten hues (blue, teal, green, lime, yellow, orange, red, magenta, purple, gray), six roles each:

| Role | Light step | Dark step |
|---|---|---|
| `background/accent/<hue>/subtler` | 100 | 900 |
| `background/accent/<hue>/subtle` | 200 | 800 |
| `background/accent/<hue>/bolder` | 500 | 400 |
| `foreground/accent/<hue>` | 600 | 300 |
| `foreground/accent/<hue>/bolder` | 700 | 200 |
| `border/accent/<hue>` | 500 | 400 |

`foreground/accent/on-bolder` goes on every bolder fill. Accents are the same in every brand and change only between Light and Dark.

## In code

| Web | iOS |
|---|---|
| `--color-background-accent-<hue>-subtle` and the rest | `DSColor.backgroundAccentBlueSubtle`, `DSColor.foregroundAccentPurple`, `DSColor.foregroundAccentOnBolder` |

## Rules

- Never use an accent to say success, warning, error or info, and never use a status colour only for decoration.
- Accent text goes on a neutral surface or on a tint of the same hue, not on another hue's fill.
- Use the border role for non-text graphics (dots, bars, chart marks); a gradient between two accent foregrounds passes at both ends.
- Contrast: accent text 5.48:1 or more, bolder text 8.06:1 or more, on-bolder 4.83:1 or more, borders 4.42:1 or more against the page.

## Decisions

- [[ADR-005 Accent colours stay apart from status colours]]
- [[ADR-006 One colour palette for every brand]]: accents alias the shared palette since 1.0.0.
