---
type: component
kind: shared
ios_build: custom view
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=75-191
figma_node: "75:191"
web: "Badge"
ios: "DSBadge"
hig:
m3:
since: "0.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Brand shape]]"
decisions:
  - "[[ADR-005 Accent colours stay apart from status colours]]"
  - "[[ADR-004 Corners follow the brand]]"
tags:
  - component
---

# Badge

A small, non-interactive status label.

> [!info] Spec
> [[components#Badge]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=75-191)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Badge` (`type`, `badgeStyle`) | `DSBadge("Paid", kind: .success, style: .subtle, icon: .check)` |
| Why | Plain text in a `<span>` | Custom because SwiftUI's `.badge(_:)` is only a count or text on a list row or tab item, not a status label |

## Guidelines it follows

- Apple HIG: no status label control; `.badge(_:)` is a count on a row or tab.
- Material 3: its badge is a count or dot on an icon, not a status label.

## Tokens

- Solid: `background/<status>/primary` with its `on-primary` foreground. Subtle (the default): `background/<status>/secondary` with its `on-secondary` foreground.
- Corners: `radius/pill`.
- Groups: [[Semantic colours]], [[Brand shape]]

## Accessibility

- Plain text, not a control. A badge that changes live goes in a `role="status"` region.
- Every Type and Style passes 4.5:1 in all six modes.

## Decisions

- [[ADR-005 Accent colours stay apart from status colours]]
- [[ADR-004 Corners follow the brand]]

## Notes

- No accent option yet: accents are for decoration, status badges are for status ([[known-gaps]]).
- Since [[Release 0.1.0]].
