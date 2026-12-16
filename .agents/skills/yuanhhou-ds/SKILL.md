---
name: yuanhhou-ds
description: Use for changes to the yuanhhou design system in Figma, React or SwiftUI, especially component sync, token checks, parity reviews and releases.
---

# Work on the design system in Codex

Start at the repository root. Read CLAUDE.md for shared rules, web/CLAUDE.md or ios/CLAUDE.md for the affected platforms and docs/known-gaps.md for intentional differences. Use GitHub main as the code baseline. Preserve local work and identify where the requested change originated.

- For a parity review, compare Figma with both implementations and report differences without editing.
- For a sync, follow .claude/skills/sync-component/SKILL.md. Treat the component name or tokens and the change origin (figma or code) as the arguments. Start with the edited side. Check native controls first, update English and Japanese, and keep the documentation frames and markdown in sync.
- For a release, follow .claude/skills/release/SKILL.md with the requested version or bump. A sync alone does not authorize publishing. Check the published token library, both builds, package tests and the packed web consumer. Stop if a required check fails. Verify the tag, GitHub release and npm publication separately.

Read these files directly in Codex. The slash commands in them describe Claude Code shortcuts. Use the connected Figma tools for Figma work and report any inaccessible surface or manual library publication separately.
