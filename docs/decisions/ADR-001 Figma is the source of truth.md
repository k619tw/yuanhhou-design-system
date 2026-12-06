---
type: decision
status: accepted
date: 2026-11-03
release: "[[Release 0.1.0]]"
affects:
  - "[[Semantic colours]]"
  - "[[Typography]]"
supersedes:
tags:
  - decision
---

# ADR-001 Figma is the source of truth

## Context

One design system has to serve two codebases, React for the web and SwiftUI for iOS, and both must look and behave as one product. Specs written in Markdown drift; so does code that is changed on one platform only.

## Decision

Figma is the published source of truth: the Tokens library for colours, corners and fonts, DS - Components for components. Web and iOS are two implementations of the same Figma system, kept in step by hand through Claude with `/sync-component`, which reads Figma first and applies each change to both platforms in one pull request.

## Consequences

- When Figma, code and docs disagree, read Figma and fix the docs to match. Docs are never trusted over Figma.
- Every change touches both platforms, the docs and the `Component documentation` frame on the component's Figma page.
- Platform names can differ where each platform has its own habits (web Button uses `variant`, iOS `.ds(.primary)`); the table is in [[ios#Same component, different names]].

## Where it lives

- [[workflow]]: how the pieces fit, and the steps of every change.
- Figma: [DS - Components](https://www.figma.com/design/GLymoPHNnAmM4irCifF2Ei/DS-Components), [Tokens](https://www.figma.com/design/5iR1wP3qoTT4uD6d20ekVv/Tokens), [iOS System Components](https://www.figma.com/design/Ow4FgnInMQhUgn0LEz4ugM/iOS-System-Components).
