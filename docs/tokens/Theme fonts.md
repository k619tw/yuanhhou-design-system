---
type: token
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: display-type.css (generated)
ios: SF Pro in every theme
decisions:
  - "[[ADR-008 Theme fonts on web, system font on iOS]]"
tags:
  - token
---

# Theme fonts

The font family and weights per theme on the web. iOS keeps SF Pro in every theme.

## In Figma

Tokens library, `02 Semantics`: `font/family/text`, `font/family/display`, `font/family/text-ja`, `font/family/display-ja` and the `font/weight/*` weights per mode. Headline, Body, Button and Caption use the text font; Large Title and Title 1 to 3 the display font.

| Theme | Text (English) | Headings (English) | Japanese |
|---|---|---|---|
| [[Default theme\|Default]] | Figtree Regular, SemiBold | Figtree Regular, SemiBold | Hiragino Sans |
| [[EVA theme\|EVA]] | Noto Serif JP Regular, Bold | Noto Serif JP Bold, Black | Noto Serif JP, same weights |
| [[Cedar theme\|Cedar]] | Cormorant Garamond Medium, SemiBold | Cormorant Garamond Medium, SemiBold | BIZ UDPMincho (Regular and Bold for text, Regular for headings) |

## In code

| Web | iOS |
|---|---|
| `--typography-font-family`, `--typography-font-family-display` per `data-theme` in `display-type.css`, each stack ending in `--typography-font-family-system`; `applyTheme()` or `loadDisplayFont()` loads the theme's Google Fonts | SF Pro, through `.dsTextStyle` |

## Rules

- An element with `data-theme` re-applies its theme's font. An area drawn in another font sets both font variables on its container.
- Cedar uses Medium (500) for regular text because Cormorant Garamond has a small x-height.
- Figma cannot show the Japanese fallback ([[known-gaps]]).

## Decisions

- [[ADR-008 Theme fonts on web, system font on iOS]]
- Shipped in [[Release 1.3.0]] (headings) and [[Release 1.4.0]] (all text).
