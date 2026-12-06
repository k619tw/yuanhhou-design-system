---
type: component
kind: web + native iOS
ios_build: native
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-167
figma_node: "18:167, 117:22"
web: "Toggle"
ios: "Toggle"
hig: https://developer.apple.com/design/human-interface-guidelines/toggles
m3: https://m3.material.io/components/switch/overview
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

# Toggle

An on/off switch for a setting that takes effect at once.

> [!info] Spec
> [[components#Toggle]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=18-167)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Toggle` (`role="switch"`) | `Toggle("Auto-renew", isOn: $on)` |
| Why | A switch built on a native input | The system switch, tinted with `action/primary` through `.dsTheme(_:)`. Do not redraw it |

## Guidelines it follows

- Apple HIG: [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles).
- Material 3: [Switch](https://m3.material.io/components/switch/overview).

## Tokens

- Track Off `border/tertiary`, On `action/primary`; both pass 3:1. The web knob is `background/primary`.
- Groups: [[Semantic colours]]

## Accessibility

- Space and Enter toggle it on web; visible 2px focus ring.
- The iOS knob is white and the Off track system grey, as iOS draws them ([[known-gaps]]).

## Decisions

- [[ADR-002 Native first on every platform]]

## Notes

-
- Since [[Release 0.1.0]].
