---
type: component
kind: web + native iOS
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=243-4
figma_node: "243:4"
web: "Modal"
ios: ".sheet, .alert, .confirmationDialog"
hig: https://developer.apple.com/design/human-interface-guidelines/sheets
m3: https://m3.material.io/components/dialogs/overview
since: "0.6.0"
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

# Modal

A dialog for a short decision or a small focused task.

> [!info] Spec
> [[components#Modal]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=243-4)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Modal` (`open`, `onClose`, `actions`) | `.sheet(isPresented:)` with `.presentationDetents`; `.alert` or `.confirmationDialog` for a short decision |
| Why | The native `<dialog>` with `showModal()` | No DS modal on iOS: the sheet keeps the grabber, detents, swipe to dismiss and VoiceOver focus |

## Guidelines it follows

- Apple HIG: [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) and [Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts).
- Material 3: [Dialogs](https://m3.material.io/components/dialogs/overview).

## Tokens

- Backdrop: `background/scrim` (web only; iOS dims the page itself). Corners: `radius/dialog`.
- Groups: [[Semantic colours]], [[Brand shape]]

## Accessibility

- Focus moves in and stays in, Escape closes it, focus returns to the opener.
- `data-autofocus` puts focus in a field such as a password ([[Release 0.6.1]]).

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- iOS sheets are on the Sheets page of the iOS System Components file.
- Since [[Release 0.6.0]].
