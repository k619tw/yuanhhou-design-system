---
type: component
kind: web + native iOS
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=309-1011
figma_node: "309:1011, 309:1012"
web: "DescriptionList"
ios: "LabeledContent + .dsStacked"
hig: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables
m3: https://m3.material.io/components/lists/overview
since: "1.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Typography]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - component
---

# Description List

Term and value pairs: project facts, order details, specifications.

> [!info] Spec
> [[components#Description List]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=309-1011)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `DescriptionList` (`layout="grid"` or `"rows"`) | `LabeledContent("Role") { Text("Lead designer") }.labeledContentStyle(.dsStacked)` |
| Why | A real `<dl>` | The native `LabeledContent`; `.dsStacked` puts the label above the value |

## Guidelines it follows

- Apple HIG: [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables).
- Material 3: a [list item](https://m3.material.io/components/lists/overview) with an overline.

## Tokens

- Label Caption 1 in `foreground/secondary`, value Body 1 in `foreground/primary`.
- Groups: [[Semantic colours]], [[Typography]]

## Accessibility

- Web: screen readers announce terms and values.
- iOS: each pair reads as one element ("Role, Lead designer").

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- Native on both platforms, so there is no shared component: `Description List (Web)` and `Labeled Content (iOS)`.
- Since [[Release 1.1.0]].
