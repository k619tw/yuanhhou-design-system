---
type: component
kind: iOS only
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=120-49
figma_node: "120:49"
web:
ios: "Section in a Form"
hig: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables
m3: https://m3.material.io/components/lists/overview
since:
status: stable
figma_status: done
web_status: none
ios_status: done
android_status: none
tokens:
  - "[[Semantic colours]]"
decisions:
  - "[[ADR-011 Grouped lists use Apple's grouped backgrounds]]"
  - "[[ADR-002 Native first on every platform]]"
tags:
  - component
---

# List Section (iOS)

iOS only: groups rows (Input, Toggle, Checkmark Row, Picker, Accordion, Labeled Content) with a header and footer.

> [!info] Spec
> [[components#List Section (iOS)]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=120-49)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | Not on web | `Form { Section { rows } header: { } footer: { } }` on `DSColor.backgroundGroupedPrimary`, rows on `DSColor.backgroundGroupedSecondary` |
| Why |  | SwiftUI's `Section` in a `Form` owns the background, corners, header and footer |

## Guidelines it follows

- Apple HIG: [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), inset grouped style.

## Tokens

- Page `background/grouped-primary`, rows `background/grouped-secondary` ([[ADR-011 Grouped lists use Apple's grouped backgrounds]]).
- Groups: [[Semantic colours]]

## Accessibility

- The rows keep their native VoiceOver and Dynamic Type behaviour.

## Decisions

- [[ADR-011 Grouped lists use Apple's grouped backgrounds]]
- [[ADR-002 Native first on every platform]]

## Notes

- Figma rows are 52 pt and the section uses `radius/xl`; SwiftUI draws the real values ([[known-gaps]]).
