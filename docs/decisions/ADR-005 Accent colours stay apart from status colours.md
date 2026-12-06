---
type: decision
status: accepted
date: 2026-11-22
release: "[[Release 0.9.0]]"
affects:
  - "[[Accent colours]]"
  - "[[Semantic colours]]"
supersedes:
tags:
  - decision
---

# ADR-005 Accent colours stay apart from status colours

## Context

Product UI needs colour with no meaning: category tags, avatars, illustrations, charts and gradients. Borrowing the status colours for that makes a decorative green read as success and a red read as an error.

## Decision

Decorative colour has its own role, `accent`, in ten hues with six roles each, kept apart from the status roles (brand, info, success, warning, error, promote). Status colours mean status; accents never do. This follows the Atlassian approach of keeping `accent` apart from the semantic roles.

## Consequences

- Accents are the same in every brand and change only between Light and Dark, so a blue tag stays blue when the brand changes.
- Every accent pair is in the contrast audit.
- "Status colours mean status" is one of the checks a person makes ([[checks]]).
- No component uses accents yet: Badge, Card and Image Card have no accent option ([[known-gaps]]).

## Where it lives

- [[Accent colours]] and the Accent colors section of [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md).
