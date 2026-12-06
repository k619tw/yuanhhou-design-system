---
type: token
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components
web: typography.css
ios: DSTextStyle
decisions:
  - "[[ADR-008 Theme fonts on web, system font on iOS]]"
tags:
  - token
---

# Typography

Text styles `<Style>/Regular` and `<Style>/Emphasized`, driven by two independent mode axes on a frame.

## In Figma

- Collection **Platform**: `Web` takes the brand's fonts from the Tokens library ([[Theme fonts]]); `iOS` is SF Pro.
- Collection **Typography**: density `Compact`, `Default` or `Loose`. On iOS these are Apple's Dynamic Type sizes Medium, Large (the default) and xLarge.
- Text styles bind `typography/*` variables, which alias the hidden `platform/<style>/<prop>/<density>` variables.

## In code

| Figma style | iOS | Web |
|---|---|---|
| Large Title | `.largeTitle` | `h1` |
| Title 1, Title 2, Title 3 | `.title`, `.title2`, `.title3` | `h2`, `h3` |
| Headline, Button 1 | `.headline` | utility classes |
| Body 1 | `.body` | `p` |
| Body 2, Button 2 | `.subheadline` | `p`, utility classes |
| Caption 1, Caption 2 | `.caption`, `.caption2` | utility classes |

On iOS use `.dsTextStyle(.body1)` on text, which also marks titles as headings for VoiceOver.

## Rules

- iOS sizes, leading, tracking and weights come from Apple's Dynamic Type tables, so text scales with the user's setting.
- Letter spacing is in px in Figma (tracking variables bind in px only).
- The semantic set is not one to one with iOS, so Body 2 and the Button styles share iOS styles.

## Decisions

- [[ADR-008 Theme fonts on web, system font on iOS]]
