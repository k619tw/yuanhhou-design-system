---
type: component
kind: shared
ios_build: custom view
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=309-76
figma_node: "309:76"
web: "Card"
ios: ".dsCard()"
hig:
m3: https://m3.material.io/components/cards/overview
since: "1.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Brand shape]]"
  - "[[Spacing and sizes]]"
decisions:
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - component
---

# Card

A surface that groups related content, or one link or button.

> [!info] Spec
> [[components#Card]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=309-76)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Card` (`variant`, `padding`, `surface`, `href`) | `VStack { … }.dsCard(.outlined, padding: .comfortable)`; one link: `.buttonStyle(.dsCard)` |
| Why | A plain container, or an `<a>` when it is one link | Custom because SwiftUI has no card; a modifier, not a view |

## Guidelines it follows

- Apple HIG: no card control.
- Material 3: [Cards](https://m3.material.io/components/cards/overview). The three styles, Filled, Outlined and Elevated, are Material 3's card types.

## Tokens

- Surface follows what it sits on (`DSCardSurface`), so the card always stands out. Pressed: `background/overlay`. Corners: `radius/card`.
- Groups: [[Semantic colours]], [[Brand shape]], [[Spacing and sizes]]

## Accessibility

- A card that is one link renders an `<a>`: its whole text is the accessible name, so keep it short.
- On iOS, wrap it in a `Button` or `NavigationLink`: VoiceOver reads it as one element.
- Pressed is a fill, not a text colour change, so contrast holds.

## Decisions

- [[ADR-004 Corners follow the brand]]

## Notes

-
- Since [[Release 1.1.0]].
