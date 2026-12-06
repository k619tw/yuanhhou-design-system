---
type: component
kind: shared
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=14-152
figma_node:
web: "Icon"
ios: "DSUtilityIcon"
hig: https://developer.apple.com/design/human-interface-guidelines/sf-symbols
m3: https://m3.material.io/styles/icons/overview
since: "0.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Spacing and sizes]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - component
---

# Utility Icon

A display-only icon: 31 Material Symbols Rounded, mapped to SF Symbols on iOS.

> [!info] Spec
> [[components#Utility Icon]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=14-152)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `<Icon name="search" />` | `DSIcon.search.image`, or `DSUtilityIcon(.search, size: .medium)` |
| Why | Material Symbols Rounded, a font ligature, so the Figma set name is the code name | Each Material icon maps to an SF Symbol; `DSUtilityIcon` is a native `Image` that scales with Dynamic Type |

## Guidelines it follows

- Apple HIG: [SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols).
- Material 3: [Icons](https://m3.material.io/styles/icons/overview), from [Material Symbols](https://fonts.google.com/icons).

## Tokens

- Sizes: `size/icon/sm|md|lg` (16, 20, 24). Colour comes from the text it sits with.
- Groups: [[Spacing and sizes]]

## Accessibility

- Decorative: hidden from screen readers, because the label next to it already says it.
- An icon that carries meaning on its own needs a text alternative on its parent.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- Figma shows the Material glyph; `(iOS)` components draw the SF Symbol, so shared components differ a little from what iOS draws ([[known-gaps]]).
- `lock` was added in [[Release 1.2.0]], making 31.
- Since [[Release 0.1.0]].
