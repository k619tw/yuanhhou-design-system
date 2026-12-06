---
type: component
kind: shared
ios_build: custom view
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=310-61
figma_node: "310:61"
web: "Timeline"
ios: "DSTimeline"
hig:
m3:
since: "1.1.0"
status: stable
figma_status: done
web_status: done
ios_status: done
android_status: planned
tokens:
  - "[[Semantic colours]]"
  - "[[Typography]]"
  - "[[Spacing and sizes]]"
decisions: []
tags:
  - component
---

# Timeline

Moments in order on a vertical line: experience, milestones, release history.

> [!info] Spec
> [[components#Timeline]] · iOS: [[ios#Component map]] · [Open in Figma](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components?node-id=310-61)

## Platforms

| | Web | iOS |
|---|---|---|
| Use | `Timeline` (`size`, `progress`) | `DSTimeline([DSTimelineItem("Designer", label: "2024")], size: .large, fill: .scroll)` |
| Why | An ordered list (`<ol>`) | Custom because SwiftUI has no timeline |

## Guidelines it follows

- Neither the Apple HIG nor Material 3 has a timeline.

## Tokens

- Optional fill in `action/primary`. The marker is a circle in every brand.
- Groups: [[Semantic colours]], [[Typography]], [[Spacing and sizes]]

## Accessibility

- Each item is one element; the line and markers are hidden from screen readers.
- With Reduce Motion the scroll fill shows full on iOS.

## Decisions

- None recorded yet.

## Notes

- Web does not drive the fill from scroll: the page sets `--timeline-progress` ([[known-gaps]]).
- Since [[Release 1.1.0]].
