---
type: component
kind: shared
ios_build: custom view
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=16-183
figma_node: "16:183"
web: "ImageCard"
ios: "DSImageCard"
hig:
m3: https://m3.material.io/components/cards/overview
since: "0.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Brand shape]]"
decisions:
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - component
---

# Image Card

A card led by media, with badges, a title, a description, and actions or a link row.

> [!info] Spec
> [[components#Image Card]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=16-183)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `ImageCard` (`variant`, `size`, `mediaRatio`, `href`, `linkLabel`, `linkNote`) | `DSImageCard(style: .plain, size: .large, title: "…", link: "Read the case study") { media }` |
| Why | An `<article>` with the title as a heading | Custom because SwiftUI has no card control |

## Guidelines it follows

- Material 3: [Cards](https://m3.material.io/components/cards/overview).

## Tokens

- Style Elevated, Outlined, Filled or Plain. Corners: `radius/card`.
- Groups: [[Semantic colours]], [[Brand shape]]

## Accessibility

- A link card is one tap target and one tab stop; its name is the link label and the title, and the note is its description.
- On iOS the link row is display only: the wrapping `Button` or `NavigationLink` is the control.
- Media needs `alt`, or `alt=""` when decorative.

## Decisions

- [[ADR-004 Corners follow the brand]]

## Notes

- Became a link card in [[Release 1.1.0]]; the `lock` note icon came in [[Release 1.2.0]].
- Since [[Release 0.1.0]].
