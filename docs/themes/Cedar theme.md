---
type: theme
figma: https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens
web: "data-theme cedar-light, cedar-dark"
ios: ".dsTheme(.cedar)"
decisions:
  - "[[ADR-004 Corners follow the brand]]"
  - "[[ADR-006 One colour palette for every brand]]"
tags:
  - theme
---

# Cedar theme

Tokens modes `Cedar Light` and `Cedar Dark`. Warm sand, soft corners and an old-style serif.

## Colours

- Sand for pages, text, borders and the brand.
- Yellow for warning, green success, blue info, red error, magenta promote and the end of the AI gradient.
- Promote's tinted fill is magenta (200 in Light, 700 in Dark) so promote badges stay visible on cards.
- `action/primary` in Dark is a light sand: never put white text on it.
- Grouped lists: sand 100 with sand 50 rows in Light, sand 900 with sand 800 rows in Dark.

## Corners

Soft: `control` 8, `card` 12, `dialog` 12, `sheet` 16, `pill` 10. See [[Brand shape]].

## Fonts

Cormorant Garamond for English (Medium and SemiBold, because of its small x-height), BIZ UDPMincho for Japanese. It draws old-style figures, so display numbers need lining figures. See [[Theme fonts]].

## History

- Until 0.7.0 the theme was called Heritage Luxury.
- 0.7.0: renamed Cedar, with woody colour families of its own.
- 1.0.0: those families became the shared sand hue and the shared status hues.

## Decisions

- [[ADR-004 Corners follow the brand]]
- [[ADR-006 One colour palette for every brand]]
- [[ADR-008 Theme fonts on web, system font on iOS]]
