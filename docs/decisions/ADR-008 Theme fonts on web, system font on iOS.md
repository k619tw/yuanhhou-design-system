---
type: decision
status: accepted
date: 2026-12-05
release: "[[Release 1.4.0]]"
affects:
  - "[[Theme fonts]]"
  - "[[Typography]]"
  - "[[EVA theme]]"
  - "[[Cedar theme]]"
supersedes:
tags:
  - decision
---

# ADR-008 Theme fonts on web, system font on iOS

## Context

Until 1.3.0 every theme used Figtree on the web, while colour and corners already changed per theme. On iOS the system font is what makes text scale with Dynamic Type and read as part of the platform.

## Decision

On the web each theme has its own fonts, from the Tokens library (`font/family/text`, `font/family/display` and the `-ja` families with their weights): Default Figtree, EVA Noto Serif JP, Cedar Cormorant Garamond with BIZ UDPMincho for Japanese. Headings followed the theme in 1.3.0 and all text in 1.4.0. iOS keeps SF Pro in every theme (native first).

## Alternatives considered

- One font for every theme. Considered on 2026-12-05 and not taken: theme fonts stayed, and their bugs were fixed in 1.4.0.
- Custom fonts on iOS. Rejected: SF Pro and Dynamic Type come with the platform ([[ADR-002 Native first on every platform]]).

## Consequences

- `display-type.css` and `displayFonts.ts` are generated from the tokens; `applyTheme()` or `loadDisplayFont()` loads the theme's fonts.
- An element with `data-theme` re-applies its theme's font, so a themed area inside a page gets its own font.
- Figma text styles draw only `font/family/text` and `font/family/display`, so Japanese in Cedar shows the fallback in Figma ([[known-gaps]]).
- Cormorant Garamond has a small x-height, so Cedar regular text uses Medium (500).

## Where it lives

- [[Theme fonts]], [[Typography]], Typography in [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md).
