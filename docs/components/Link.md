---
type: component
kind: web + native iOS
ios_build: native + DS style
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=209-13
figma_node: "209:13, 209:20"
web: "Link"
ios: ".dsLink()"
hig:
m3:
since: "0.4.0"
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

# Link

A text link to another page, screen or site.

> [!info] Spec
> [[components#Link]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=209-13)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Link` (underlined, Body 1, Body 2 or Caption 1) | `Link("Read the story", destination: url).dsLink(.body2)` |
| Why | A real `<a href>` | SwiftUI's native `Link`; `.dsLink(_:)` sets the Emphasized font and the `action/primary` tint, no underline, as in Apple's apps |

## Guidelines it follows

- Apple HIG: no separate links page; system apps set links apart with the tint, not an underline.
- Web: the `<a>` element; colour is not the only signal, so web links are underlined.

## Tokens

- Text: `action/primary`. Links go on `background/primary`.
- Groups: [[Semantic colours]], [[Typography]]

## Accessibility

- Web: keyboard focus shows the 2px `border/focus` ring; a link that opens a new tab says so.
- iOS: VoiceOver reads it as a link, Dynamic Type scales it, standalone links get a 44 pt hit area.

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

- Figma: `Link (Web)` and `Link (iOS)` on the Link page.
- Since [[Release 0.4.0]].
