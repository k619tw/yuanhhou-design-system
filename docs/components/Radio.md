---
type: component
kind: web + native iOS
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=82-59
figma_node: "82:59, 125:70"
web: "Radio, RadioGroup"
ios: "Picker"
hig: https://developer.apple.com/design/human-interface-guidelines/pickers
m3: https://m3.material.io/components/radio-button/overview
since: "0.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
decisions:
  - "[[ADR-002 Native first on every platform]]"
tags:
  - component
---

# Radio

Choose exactly one option from a short list.

> [!info] Spec
> [[components#Radio]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=82-59)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Radio`, `RadioGroup` | `Picker` with `.pickerStyle(.inline)`, `.menu` or `.segmented` |
| Why | Native `<input type="radio">` in a `<fieldset>` | iOS has no radio control. Figma shows `Picker (iOS)` |

## Guidelines it follows

- Apple HIG: [Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers).
- Material 3: [Radio button](https://m3.material.io/components/radio-button/overview).

## Tokens

- Unselected ring `border/tertiary`, Error `border/error`, selected ring and dot `action/primary`: all pass 3:1.
- Groups: [[Semantic colours]]

## Accessibility

- Tab enters the group at the selected radio; arrow keys move and select.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- A custom radio was built on iOS once and replaced by `Picker`.
- Since [[Release 0.1.0]].
