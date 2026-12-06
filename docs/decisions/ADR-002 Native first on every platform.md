---
type: decision
status: accepted
date: 2026-11-03
release: "[[Release 0.1.0]]"
affects:
  - "[[Toggle]]"
  - "[[Input]]"
  - "[[Checkbox]]"
  - "[[Radio]]"
  - "[[Accordion]]"
  - "[[Segmented Control]]"
  - "[[Modal]]"
  - "[[Link]]"
  - "[[Description List]]"
  - "[[List Section (iOS)]]"
supersedes:
tags:
  - decision
---

# ADR-002 Native first on every platform

## Context

A Figma component is a design, not an order to redraw it on every platform. Native controls come with VoiceOver, Dynamic Type, Voice Control, a 44 pt hit target and keyboard use for free, and people already know how they behave. A redrawn control has to rebuild all of that, and usually falls short.

## Decision

Before building any component, look for the OS-level control: SwiftUI and the Apple HIG on iOS, Material 3 and Compose on Android, the semantic HTML element on the web. If one exists, no component is built for that platform. The native control is used, styled only through tokens (`.tint`, a `ButtonStyle`, `ToggleStyle` or `DisclosureGroupStyle`), and shown in Figma as `<Component> (iOS)`. A custom view is built only when there is no equivalent, and `docs/ios.md` says why.

iOS has no checkbox or radio: it uses `Toggle`, `Picker` and checkmark rows.

## Alternatives considered

- Redraw every Figma component on every platform for pixel match. Rejected: a custom checkbox, radio, text field and accordion were each built on iOS and later replaced by the native control.

## Consequences

- Figma names show the platform: no suffix is shared, `(Web)` is web only, `(iOS)` is the native control drawn with tokens.
- Some native controls keep Apple's look in every brand: the segmented `Picker` keeps Apple's colours, and native controls keep Apple's corners (see [[ADR-004 Corners follow the brand]]).
- A machine check guards it since 2026-11-26 (see [[ADR-010 A mistake made twice becomes a check]]).

## Where it lives

- [[ios#Rule: native first (hard rule)]] and the component map in [[ios]].
- `node scripts/check-native-first.mjs`, described in [[checks]].
- Open the [[Design system.base#Native first|Native first table]] to see each component's iOS build.
