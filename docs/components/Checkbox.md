---
type: component
kind: web + native iOS
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=82-36
figma_node: "82:36, 124:58"
web: "Checkbox, CheckboxGroup"
ios: "Toggle, checkmark rows"
hig: https://developer.apple.com/design/human-interface-guidelines/toggles
m3: https://m3.material.io/components/checkbox/overview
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

# Checkbox

Choose any number of options, or agree to one statement.

> [!info] Spec
> [[components#Checkbox]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=82-36)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Checkbox`, `CheckboxGroup` | `Toggle` for one yes or no; checkmark rows bound to a `Set` for several |
| Why | A native `<input type="checkbox">` | iOS has no checkbox control. Figma shows `Checkmark Row (iOS)` |

## Guidelines it follows

- Apple HIG: [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) and checkmark rows in [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables).
- Material 3: [Checkbox](https://m3.material.io/components/checkbox/overview).

## Tokens

- Unchecked `border/tertiary`, Error `border/error`, checked `action/primary`: all pass 3:1. The check mark is `background/primary`.
- Groups: [[Semantic colours]]

## Accessibility

- A group is a `<fieldset>` with a `<legend>`; Mixed exposes `aria-checked="mixed"`.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- A custom checkbox was built on iOS once and replaced by `Toggle` and checkmark rows.
- Since [[Release 0.1.0]].
