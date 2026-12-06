---
type: component
kind: web + native iOS
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=281-36
figma_node: "281:36"
web: "SegmentedControl"
ios: "Picker (.segmented)"
hig: https://developer.apple.com/design/human-interface-guidelines/segmented-controls
m3: https://m3.material.io/components/segmented-buttons/overview
since: "0.8.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Brand shape]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - component
---

# Segmented Control

Pick one of 2 to 5 short options that switch a view or a setting at once.

> [!info] Spec
> [[components#Segmented Control]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=281-36)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `SegmentedControl` (`size`, `fullWidth`, `ariaLabel`) | `Picker("Range", selection: $range) { … }.pickerStyle(.segmented)` |
| Why | Built on native radios, so Tab and the arrow keys work | The native segmented control. Apple draws it and `.tint` does not reach it, so it keeps Apple's colours in every brand |

## Guidelines it follows

- Apple HIG: [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls).
- Material 3: single-select [Segmented buttons](https://m3.material.io/components/segmented-buttons/overview).

## Tokens

- Web corners: `radius/pill`. Labels `foreground/primary` and `foreground/secondary` pass 4.5:1.
- Groups: [[Semantic colours]], [[Brand shape]]

## Accessibility

- Selection shows by the thumb and the label colour together, not colour alone.
- With reduced motion the thumb moves without animating.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- The iOS copy lives in the iOS System Components file (Segmented Controls page, node `507:24683`), not in DS - Components.
- Since [[Release 0.8.0]].
