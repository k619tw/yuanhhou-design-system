---
type: inbox
status: new
captured: 2026-12-06
source: https://developer.apple.com/design/human-interface-guidelines/accessibility
affects:
  - "[[Semantic colours]]"
  - "[[Colour palette]]"
tags:
  - inbox
---

# Increase Contrast on iOS

## What I saw

iOS does not respond to Increase Contrast: the Tokens library has no high-contrast values ([[known-gaps]]). The Apple HIG asks apps to support it; see [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [Color](https://developer.apple.com/design/human-interface-guidelines/color).

## What it means for the kit

- Because every hue has the same luminance per step ([[Colour palette]]), a high-contrast value could be "one step further from the surface" for each role, in every theme at once.
- Six modes would become twelve in Figma, or high contrast lives only in code. Either needs a decision.

## Next step

- [ ] Native-first check: what SwiftUI gives for free (`colorSchemeContrast`).
- [ ] Draft a decision with the trade-off.
