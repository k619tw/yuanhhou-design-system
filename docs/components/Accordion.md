---
type: component
kind: web + native iOS
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-221
figma_node: "18:221, 137:129"
web: "Accordion"
ios: "DisclosureGroup + .dsAccordion"
hig: https://developer.apple.com/design/human-interface-guidelines/disclosure-controls
m3:
since: "0.1.0"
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

# Accordion

An expandable, text-based section: a header that opens a content region.

> [!info] Spec
> [[components#Accordion]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-221)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Accordion` | `DisclosureGroup("Shipping and returns", isExpanded: $open) { Text("…") }.disclosureGroupStyle(.dsAccordion)`, with `.dsAccordionList()` on the `Form` |
| Why | A `<button>` in a heading that controls a region | The native disclosure group. The small style only recolours the chevron, which the system draws in a colour that cannot be changed |

## Guidelines it follows

- Apple HIG: [Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls).
- Material 3 has no accordion.

## Tokens

- Web chevron `foreground/secondary`; iOS chevron `action/secondary` (accepted below 3:1 in Light, see [[known-gaps]]).
- Groups: [[Semantic colours]], [[Typography]]

## Accessibility

- One tab stop: the whole header is the button and the chevron is hidden.
- Content is a `role="region"` labelled by its header.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- A custom accordion was built on iOS once and replaced by `DisclosureGroup`.
- Since [[Release 0.1.0]].
