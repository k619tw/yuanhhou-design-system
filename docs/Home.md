---
type: home
tags:
  - home
---

# yuanhhou design system

One Figma design system, built for the web (React, `@yuanhhou/ds`) and iOS (SwiftUI, YuanhhouDSKit). This vault is the thinking side of it: why each decision was made, what each component is on each platform, and how the system changed release by release. The specs stay where they are, and the notes link to them.

> [!tip] Start here
> - [[Map.canvas|Map]]: how Figma, tokens, themes, components and the two platforms connect.
> - [[Design system.base|Tables]]: components, decisions, releases and the inbox as tables.
> - [[workflow]]: the steps every change follows.

## Components

![[Design system.base#Components]]

## Decisions

![[Design system.base#Decisions]]

## Foundations

| Tokens | Themes |
|---|---|
| [[Colour palette]] | [[Default theme]] |
| [[Semantic colours]] | [[EVA theme]] |
| [[Accent colours]] | [[Cedar theme]] |
| [[Brand shape]] | |
| [[Typography]] | |
| [[Theme fonts]] | |
| [[Spacing and sizes]] | |

## The specs (unchanged, also read on GitHub)

| Note | What |
|---|---|
| [[components]] | Every component: when to use, properties, layout, colour tokens, do and don't, accessibility, code |
| [[ios]] | How each component is used in SwiftUI, and the native-first rule |
| [[workflow]] | How Figma, the token generator, the two packages and the apps fit together |
| [[checks]] | The machine checks and the checks a person makes |
| [[known-gaps]] | What is missing or accepted. Read it before calling something a bug |

Files outside this folder open on GitHub: [design-system-rules.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/design-system-rules.md) (token layers, colour pairing, platform rules), [CHANGELOG.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/CHANGELOG.md) and [tokens/README.md](https://github.com/k619tw/yuanhhou-design-system/blob/main/tokens/README.md).

## Folders

| Folder | One note per | Template |
|---|---|---|
| `decisions/` | Decision (ADR): context, decision, consequences | [[ADR template]] |
| `components/` | Component: platforms, guidelines, tokens, accessibility | [[Component template]] |
| `tokens/` | Token group: what it is, where it lives in Figma and code | [[Token template]] |
| `themes/` | Theme (brand): colours, corners, fonts, history | [[Theme template]] |
| `releases/` | Version: what changed and why | [[Release template]] |
| `inbox/` | Something to look into: a HIG or Material 3 update, a gap, an idea | [[Inbox template]] |

New notes land in `inbox/`. To start a note from a template, open the command palette (Cmd+P) and run **Templates: Insert template**. If the command is missing, turn on Settings > Core plugins > Templates.

## Rules for this vault

- **Link, don't copy.** A note says why and links to the spec. The specs in [[components]], [[ios]] and the rules file stay the source; Figma stays the source of truth over all of them.
- **Names must exist.** `node scripts/check-docs.mjs` reads these notes too: every Swift name, CSS variable and colour token in a code span must exist in the code, as in the other docs.
- **Public.** The repository is public. Nothing private, no colleagues' real names, no screenshots. Pasted images go to `attachments/`, which git ignores; link to Figma instead.
- **Wikilinks** for notes in this vault, GitHub links for files outside `docs/`.
- **Keep it current.** `/sync-component` updates the component's note and adds a decision when a change makes one; `/release` adds the release note.
