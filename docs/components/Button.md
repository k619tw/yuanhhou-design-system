---
type: component
kind: shared
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=4-94
figma_node: "4:94"
web: "Button"
ios: ".buttonStyle(.ds(.primary))"
hig: https://developer.apple.com/design/human-interface-guidelines/buttons
m3: https://m3.material.io/components/buttons/overview
since: "0.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Brand shape]]"
  - "[[Typography]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - component
---

# Button

Triggers an action or submits a form.

> [!info] Spec
> [[components#Button]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=4-94)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Button` from `@yuanhhou/ds` (`variant`, `size`) | `Button("Save") {}.buttonStyle(.ds(.primary, size: .large))` |
| Why | A real `<button>` with token styles | A `ButtonStyle` on the native `Button`, so VoiceOver, Dynamic Type and the hit target stay native |
| Icons | Leading and trailing icon props | `DSButtonLabel("Continue", trailing: .chevronRight)`: custom because SwiftUI's `Label` has one icon |

## Guidelines it follows

- Apple HIG: [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons). The HIG capsule describes the system styles; a custom `ButtonStyle` may take the brand's corners.
- Material 3: [Buttons](https://m3.material.io/components/buttons/overview).

## Tokens

- Primary: `background/brand/primary` with `foreground/brand/on-primary`. Pressed: `background/brand/primary-pressed`.
- Secondary and Tertiary have no fill: pressed is `background/overlay`, the outline is `border/brand`, the focus ring `border/focus`.
- Corners: `radius/pill` ([[Brand shape]]), so EVA buttons are square and Cedar soft.
- Groups: [[Semantic colours]], [[Brand shape]], [[Typography]]

## Accessibility

- Web: a real `<button>`, never a `div`, with a 2px `border/focus` ring.
- Small (36) gets a 44 by 44 hit area on touch; iOS Small takes 44 pt in layouts (`expandsHitArea`).
- Labels wrap instead of truncating at large text sizes.

## Decisions

- [[ADR-002 Native first on every platform]]
- [[ADR-004 Corners follow the brand]]

## Notes

- A link that looks like a button is the native `Link` with `.buttonStyle(.ds(.secondary))` on iOS, so VoiceOver reads it as a link.
- Since [[Release 0.1.0]].
