---
type: inbox
status: new
captured: 2026-12-06
source: https://m3.material.io/components/tabs/overview
affects: []
tags:
  - inbox
---

# Select and Tabs on web

## What I saw

Select and Tabs are not built on web ([[known-gaps]]).

## What it means for the kit

- Select: the native `<select>` element first (native-first rule). Material 3 calls it a menu or an exposed dropdown; on iOS it is a `Picker` with `.menu` ([[Radio]]).
- Tabs: no single HTML element. [Material 3 tabs](https://m3.material.io/components/tabs/overview) switch views inside a page; iOS uses a tab bar for app sections and a segmented control inside a view ([[Segmented Control]]).

## Next step

- [ ] Ask for the native-first verdict before building.
- [ ] If built, add a component note from the [[Component template]].
