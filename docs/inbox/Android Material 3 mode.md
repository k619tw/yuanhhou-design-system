---
type: inbox
status: new
captured: 2026-12-06
source: https://m3.material.io/foundations/design-tokens/overview
affects:
  - "[[Typography]]"
  - "[[Semantic colours]]"
tags:
  - inbox
---

# Android Material 3 mode

## What I saw

Android is planned in the rules file (Platform rule, item 7): an `Android` mode in the `Platform` collection with Roboto and the Material 3 type scale, and Compose controls taking the Semantics colours through a `MaterialTheme` colour scheme per theme. Every component note has `android_status: planned`.

## What it means for the kit

- Type: map the semantic styles to the Material 3 type scale (Body 1 to `bodyLarge`, Body 2 to `bodyMedium`, Button to `labelLarge`). See [Material 3 typography](https://m3.material.io/styles/typography/overview).
- Colour: map `02 Semantics` to Material 3 colour roles per theme. See [Material 3 colour roles](https://m3.material.io/styles/color/roles).
- Native first on Android: `Switch`, `TextField`, `OutlinedTextField`, `Checkbox`, `RadioButton`, segmented buttons and dialogs exist in Compose, so most `(Web)` components become `(Android)` copies, not new builds.

## Next step

- [ ] Native-first verdict per component for Compose.
- [ ] Decide the colour role mapping, then write it up as a decision.
