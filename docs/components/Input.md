---
type: component
kind: web + native iOS
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-109
figma_node: "18:109, 116:51"
web: "Input"
ios: ".dsTextField()"
hig: https://developer.apple.com/design/human-interface-guidelines/text-fields
m3: https://m3.material.io/components/text-fields/overview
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
tags:
  - component
---

# Input

A single-line text field with a label and helper text.

> [!info] Spec
> [[components#Input]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-109)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Input` with label, helper and error | `TextField("Email", text: $email).dsTextField()` in a `Form` section; footer text with `.dsTextFieldFooter(isError:)` |
| Why | A labelled `<input>` | The native field: font Body 1, token colours, cursor in the app tint. No DS input on iOS |

## Guidelines it follows

- Apple HIG: [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).
- Material 3: [Text fields](https://m3.material.io/components/text-fields/overview).

## Tokens

- The outline uses `border/tertiary` (passes 3:1), Error `border/error`. Corners (web): `radius/control`. Native iOS rows keep Apple's corners.
- Groups: [[Semantic colours]], [[Brand shape]], [[Typography]]

## Accessibility

- Web: `<label for>`, helper and error through `aria-describedby`, `aria-invalid` on error.
- The clear button is an [[Icon Button]] labelled "Clear" that returns focus to the field.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- A custom text field was built on iOS once and replaced by the native one ([[ADR-002 Native first on every platform]]).
- Since [[Release 0.1.0]].
