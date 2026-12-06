---
type: theme
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: "data-theme eva-light, eva-dark"
ios: ".dsTheme(.eva)"
decisions:
  - "[[ADR-009 EVA is red and black]]"
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - theme
---

# EVA theme

Tokens modes `EVA Light` and `EVA Dark`. Red and black, sharp corners and a serif.

## Colours

- Pages: blush (red 50) with white cards in Light; maroon (red 900) with red 800 cards in Dark. It never shares Default's white or black page.
- Brand: red 500 (`#DF0526`) fills, red text and links (red 400 in Dark). Brand and error share one red, so errors always carry their icon and message.
- Focus ring: orange (500 in Light, 300 in Dark).
- AI gradient: orange 500 to red 500 in Light, so both stops keep 4.5:1 on the blush page.
- Gray neutrals; lime for success, purple for promote; blue, orange and red for info, warning and error.

## Corners

Sharp: every semantic radius is 0. See [[Brand shape]].

## Fonts

Noto Serif JP for text (Regular, Bold) and headings (Bold, Black), in English and Japanese. Titles need a little more line height because Noto Serif JP is tall. See [[Theme fonts]].

## History

- Until 1.3.0 EVA was purple and lime.
- 1.0.0: aliased the shared palette at the nearest luminance.
- 1.3.0: red and black, heading font. 1.4.0: text font, AI gradient start moved to orange 500.

## Decisions

- [[ADR-009 EVA is red and black]]
- [[ADR-004 Corners follow the brand]]
- [[ADR-008 Theme fonts on web, system font on iOS]]
