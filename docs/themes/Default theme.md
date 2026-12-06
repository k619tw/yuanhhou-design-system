---
type: theme
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: "data-theme light, dark"
ios: ".dsTheme(.default)"
decisions:
  - "[[ADR-006 One colour palette for every brand]]"
tags:
  - theme
---

# Default theme

Tokens modes `Light` and `Dark`.

## Colours

- Pages: white in Light, black in Dark. Gray neutrals for text and borders, a slightly cool gray since 1.0.0.
- Brand: blue 500 (`#2C6ECB`) since [[Release 1.0.0]] (was `#0073E5`). Info, links and the focus ring follow it.
- `action/primary` is blue 400 in Dark, so tints pass 4.5:1 on the page and on cards.
- Grouped lists: gray 50 with white rows in Light, black with gray 900 rows in Dark.

## Corners

Round: `control` 12, `card` 16, `dialog` 16, `sheet` 24, `pill` capsule. See [[Brand shape]].

## Fonts

Figtree on the web, Hiragino Sans for Japanese. See [[Theme fonts]]. iOS keeps the system font in every theme.

## History

- 0.4.0: Dark tint lightened so links and control fills pass on every surface.
- 1.0.0: moved to the shared palette; brand blue is blue 500.

## Decisions

- [[ADR-006 One colour palette for every brand]]
