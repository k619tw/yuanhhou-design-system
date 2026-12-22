# Workflow

How a change moves between Figma, the two packages and the apps, who can start one, and the steps every change follows. The same flow is on the board in the Figma file [Ai Design Systems Workflow](https://www.figma.com/design/IJKMYKXRddNKjFwY9yWYAv/Ai-Design-Systems-Workflow?node-id=4-2).

## Start in Codex

Open the repository root and ask Codex to use [$yuanhhou-ds](../.agents/skills/yuanhhou-ds/SKILL.md). For example, “Use $yuanhhou-ds to compare Button in Figma, React and SwiftUI. Report differences only.” To apply a change, say which side changed, such as “Sync the Button change I made in Figma to both platforms.”

Codex reads the same component and release instructions as Claude Code. A sync stops before publication. Request a release separately when the change is ready.

## How the pieces fit

No single file is the source of truth: the person making the change is, and design and code follow (see [Who starts a change](#who-starts-a-change)). Colors and the brand corners are exported once from the Tokens library and generated for both platforms; components are synced through Codex or Claude Code using the same component instructions, from Figma to code or from code to Figma. Real apps, starting with the portfolio, adopt each release and send back what they find.

```mermaid
flowchart LR
  subgraph Figma["Figma"]
    T["Tokens library<br/>01 Primitives: one palette, 11 hues<br/>02 Semantics: colors + brand corners, 8 modes"]
    C["DS - Components<br/>components + doc frames"]
    S["iOS System Components<br/>native iOS controls, brand applied"]
  end

  subgraph Repo["tokens/"]
    E["export-figma.js"]
    J["colors.json"]
    G["generate.mjs"]
    PA["palette.mjs<br/>one palette + AA audit"]
  end

  subgraph Web["web/ · @yuanhhou/ds"]
    WC["colors.css, shape.css<br/>(generated)"]
    WR["React components<br/>tokens.css, primitives.css, typography"]
    WL["npm run build:lib<br/>lib/index.js, style.css, fonts, types"]
  end

  subgraph IOS["ios/YuanhhouDSKit · Swift package"]
    IC["DSColor+Tokens.swift, DSShape+Tokens.swift<br/>(generated)"]
    IR["SwiftUI styles<br/>DSColor, DSPrimitive, .ds fonts, DSIcon"]
  end

  subgraph Apps["Apps"]
    WD["Web demo catalog"]
    ID["iOS demo app"]
    X["Real apps<br/>portfolio: yuanhhou.com + iOS app"]
  end

  T --> E --> J --> G
  G --> WC
  G --> IC
  PA -- "primitives" --> WR
  PA -- "primitives" --> IR
  C -- "/sync-component" --> WR
  WR -. "/sync-component code" .-> C
  C -- "/sync-component" --> IR
  S -. "native controls,<br/>styled with tokens" .-> IR
  WC --> WL
  WR --> WL
  WL --> WD
  WL -- "npm install @yuanhhou/ds" --> X
  IC --> ID
  IR --> ID
  IC -- "Git URL, tag vX.Y.Z" --> X
  IR -- "Git URL, tag vX.Y.Z" --> X
  X -. "findings go through<br/>the same loop" .-> C
```

## Who starts a change

Each role starts where they already work, and Claude carries the change to the rest.

| Who | Starts in | What happens next |
|---|---|---|
| Designer | Figma: a component in DS - Components, or a colour in the Tokens library | `/sync-component <Component> figma` updates React, SwiftUI and the docs. A colour is published, exported and generated for both platforms |
| Engineer | Code, in `web/` or `ios/` | `/sync-component <Component> code` updates the Figma component and its doc frame, the other platform and the docs |
| PM | A prototype in Claude Design, built from the system's real components | What the prototype needs and the system lacks comes back as a change and goes through the same loop |

Colors and the brand corners are the one fixed start: the code is generated from the Tokens library, so a colour change begins there, whoever asks for it.

## Making a change

The same steps whether the change starts in Figma, in code or with feedback from an app. `/sync-component <Component|tokens> [figma|code]` runs them for React and SwiftUI together. Every change goes in a pull request: the Checks workflow (`.github/workflows/checks.yml`) and the Visual workflow run on it, and it merges to `main` once they pass. Its description lists the pages it changes under `## Visual changes` ([checks.md](checks.md)). Only a release commit goes straight to `main`.

```mermaid
flowchart TD
  A["Change in Figma or in code,<br/>a prototype, or feedback from an app"] --> B["/sync-component"]
  B --> R["1. Read where it changed<br/>then Figma, use_figma, read-only"]
  R --> D["2. Diff against code<br/>web/ and ios/YuanhhouDSKit"]
  D --> K{"Colors or corners changed?"}
  K -- yes --> P["Publish Tokens library<br/>check-published.mjs confirms it<br/>export-figma.js → colors.json<br/>node tokens/generate.mjs"]
  K -- no --> AP
  P --> AP["3. Apply to both platforms<br/>React + SwiftUI, native first,<br/>tokens only, English + Japanese strings"]
  AP --> DOC["4. Update docs<br/>components.md, ios.md, rules"]
  DOC --> FR["Update the Figma<br/>Component documentation frame,<br/>description and library guidelines"]
  FR --> SW["Sweep every .md, every page's<br/>doc frame and description for old wording"]
  SW --> V["5. Validate<br/>generate.mjs --check · palette.mjs --check · rule checks<br/>build · build:lib · lint · browser<br/>xcodebuild · xcodebuild test · simulator (on a Mac)"]
  V --> OK{"All clean?"}
  OK -- no --> AP
  OK -- yes --> REP["6. Report<br/>what changed, what was not verified"]
  REP --> PR["Pull request, visual changes listed<br/>Checks run in CI: tokens, contrast,<br/>rule checks, web build and lint<br/>iOS: package tests and demo app build<br/>Visual: every page in 8 modes vs main<br/>Figma parity report"]
  PR --> M["Merge to main<br/>once the checks pass"]
  M --> REL["/release<br/>Tokens library published? check-published.mjs<br/>version · CHANGELOG.md · Figma Release Note<br/>test in an outside app · re-sync Claude Design · push to main<br/>GitHub Actions: Claude Design holds the version?<br/>GitHub Actions: tag vX.Y.Z, GitHub release, npm<br/>DS - Components library: you publish"]
  REL --> AD["Adopt<br/>portfolio pull request: new @yuanhhou/ds + YuanhhouDSKit pin<br/>its checks · merge deploys yuanhhou.com · live check<br/>Figma Live page"]
  AD -. "findings" .-> A
```

## What stays manual, and why

Everything else in the flow is a command or a workflow. These steps stay with a person, each for a reason, and each has a check where one is possible.

| Step | Why it is manual | What checks it |
|---|---|---|
| Publishing the Figma libraries (Tokens, DS - Components) | Figma has no API to publish a library | `tokens/check-published.mjs` for the Tokens library, in the `/release` preflight. DS - Components: none yet |
| Looking at iOS in the simulator | It needs a person and a Mac | The iOS workflow builds the demo app and runs the package tests on every pull request that touches `ios/` or `tokens/` |
| Native first before building, the Figma doc frames, status colours | They need judgement | The GM assistant and the checks a person makes in [checks.md](checks.md) |
| Whether a visual change was meant | Only the author knows | The Visual workflow fails on a changed page the pull request does not list |
| Re-syncing Claude Design | Only a Claude session with the artifact tools can write it | `scripts/check-claude-design.mjs` in the release workflow refuses a version Claude Design does not hold |
| Whether React still looks like Figma | Figma and a browser never draw text the same, so it cannot be a pass or fail | The Figma parity report, weekly and on component pull requests |

## After a release: adopt

Real apps take each release the way any outside app would, which is how gaps in the kit show up.

| Where | What happens |
|---|---|
| Portfolio site (yuanhhou.com) | A pull request in the portfolio repo moves `@yuanhhou/ds` to the new version. Its checks run: lint, build, text cut off at 320 px in English and Japanese, axe (WCAG 2.2 AA) and contrast in every theme. Merging to `main` deploys through Cloudflare, then the live site is checked. |
| Portfolio iOS app | The same pull request moves the app's YuanhhouDSKit pin. Xcode build and simulator check on the Mac. |
| Claude Design | Re-synced in the release itself, before the push: tokens, the component bundle and the docs (`claude-design/README.md`). A prototype there then uses the released components. |
| Figma Live page | The 1:1 Figma copy of the site, built on the library variables and text styles, is kept in step when the site or the library changes. |

What they find comes back as a change (feedback from an app) and goes through the same loop.

## The team

The main Claude session acts as GM of Design: it plans the work, hands pieces to the subagents in `.claude/agents/`, checks what they return, and is the only one that commits, pushes or runs `/release`. Each subagent ends its report with **Questions for the GM**, which the PM collects.

| Agent | Role | Model, effort | Owns |
|---|---|---|---|
| `content-designer` | Content Designer | Sonnet, low | English and Japanese strings, doc wording, the markdown sweep |
| `web-engineer` | Staff Web Engineer | Opus, medium | React and CSS in `web/`, web validation and browser check |
| `ds-designer` | Design Systems Designer assistant | Sonnet, medium | Figma components, variables, doc frames, the Figma sweep |
| `ios-engineer` | Staff iOS Engineer | Opus, medium | SwiftUI in `ios/`, iOS validation and simulator check |
| `gm-assistant` | GM assistant | Sonnet, medium | Native-first verdict before building; after building, checks that web, iOS, content, Figma and docs agree (read-only, no edits) |
| `pm` | Product Manager | Sonnet, medium | Summary, flagged questions, risks, release notes draft for `/release`, and framing the work as a portfolio case study |

```mermaid
flowchart LR
  GM["GM of Design<br/>main session"] --> RF["GM assistant<br/>native-first verdict"]
  RF --> AK["DS designer<br/>Figma"]
  RF --> SM["Web engineer<br/>web/"]
  RF --> VT["iOS engineer<br/>ios/"]
  CJ["Content designer<br/>strings + docs"] --> SM
  CJ --> VT
  AK --> RV["GM assistant<br/>cross-team check"]
  SM --> RV
  VT --> RV
  CJ --> RV
  RV --> PM["PM<br/>summary · questions · notes · portfolio"]
  PM --> GM
  GM --> REL["Commit, push,<br/>/release"]
```

## Where each step's rules live
| Step | Rules |
|---|---|
| Native first, color pairing, contrast | [design-system-rules.md](../design-system-rules.md) |
| Component specs | [components.md](components.md) |
| SwiftUI usage | [ios.md](ios.md) |
| Token export, palette and generation | [tokens/README.md](../tokens/README.md) |
| Machine checks, screenshot checks and the checks a person makes | [checks.md](checks.md), [.github/workflows/](../.github/workflows/) (`checks.yml`, `visual.yml`, `figma-parity.yml`) |
| What is missing or accepted | [known-gaps.md](known-gaps.md) |
| The sync skill | [.claude/skills/sync-component/SKILL.md](../.claude/skills/sync-component/SKILL.md) |
| Releases and notes | [.claude/skills/release/SKILL.md](../.claude/skills/release/SKILL.md), [CHANGELOG.md](../CHANGELOG.md), [.github/workflows/release.yml](../.github/workflows/release.yml) |
| The team's roles | [.claude/agents/](../.claude/agents/) |
