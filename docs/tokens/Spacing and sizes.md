---
type: token
figma: https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components
web: tokens.css
ios: DSSpacing, DSSpace, DSRadius, DSSize, DSBorderWidth
decisions: []
tags:
  - token
---

# Spacing and sizes

The Dimension scale: spacing on an 8 pt rule, the radius scale, sizes and border widths. Copied by hand into code, not generated ([[known-gaps]]).

## In Figma

`Dimension` collection in DS - Components, plus the semantic `space/gap`, `space/inset` and `space/page` tokens in the Tokens library.

| Figma | px | Web |
|---|---|---|
| `spacing/25` | 2 | `--spacing-2xs` |
| `spacing/50` | 4 | `--spacing-xs` |
| `spacing/100` | 8 | `--spacing-sm` |
| `spacing/150` | 12 | `--spacing-md` |
| `spacing/200` | 16 | `--spacing-lg` |
| `spacing/300` | 24 | `--spacing-xl` |
| `spacing/400` | 32 | `--spacing-2xl` |
| `spacing/600` | 48 | `--spacing-3xl` |

- Radius scale: `sm` 8, `md` 12, `lg` 16, `xl` 24, `full` 999. Brand corners are separate: [[Brand shape]].
- Icon sizes: `size/icon/sm|md|lg` (16, 20, 24). Border widths: thin 1, default 1.5, focus 2.

## In code

| Web | iOS |
|---|---|
| `--spacing-sm`, `--radius-md`, `--size-icon-md`, `--border-width-focus`, in `tokens.css` | `DSSpacing`, `DSSpace`, `DSRadius`, `DSSize`, `DSBorderWidth` |

## Rules

- Component padding and gap bind to `spacing/<N>` in Figma; code uses the same values, never raw px where a token exists.
- Icon Button and Input heights are fixed values, not bound to `size/control/*` yet ([[known-gaps]]).
