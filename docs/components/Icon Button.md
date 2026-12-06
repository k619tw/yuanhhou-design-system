---
type: component
kind: shared
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=15-99
figma_node: "15:99"
web: "IconButton"
ios: "DSIconButton"
hig: https://developer.apple.com/design/human-interface-guidelines/buttons
m3: https://m3.material.io/components/icon-buttons/overview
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

# Icon Button

An interactive button that shows only an icon.

> [!info] Spec
> [[components#Icon Button]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=15-99)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `IconButton` with `aria-label` | `DSIconButton(.close, label: "Close", kind: .tertiary, size: .small) { }` |
| Why | A real `<button type="button">` | A native `Button` with a `ButtonStyle`; the box and glyph grow with Dynamic Type |

## Guidelines it follows

- Apple HIG: [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons).
- Material 3: [Icon buttons](https://m3.material.io/components/icon-buttons/overview).

## Tokens

- Same types and pairs as [[Button]]. Corners: `radius/control`.
- Groups: [[Semantic colours]], [[Brand shape]]

## Accessibility

- Always has an accessible name (`aria-label` on web, `label:` on iOS); the icon itself is hidden from screen readers.
- Toggle-style icon buttons also need `aria-expanded` or `aria-pressed`.
- Small gets a 44 pt hit area.

## Decisions

- [[ADR-004 Corners follow the brand]]

## Notes

- The icon rule: an icon that triggers an action is an Icon Button. An icon inside something already tappable is a [[Utility Icon]].
- Since [[Release 0.1.0]].
