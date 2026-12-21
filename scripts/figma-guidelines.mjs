#!/usr/bin/env node
/* Builds the Figma library guidelines of DS - Components from the repository docs.
 *
 * Figma's agent reads a library's guideline files whenever the library is on in a file, so stale guidelines teach it
 * removed components and old rules (in December 2026 they still described the library before 0.5). The guidelines
 * are the repository docs, with links rewritten so they still work outside the repository:
 *   README.md                 written here: the file map, the rules that always hold, the component table
 *   design-system-rules.md    from design-system-rules.md
 *   components.md             from docs/components.md: the component table and the conventions every component follows
 *   component-<anchor>.md     from docs/components.md: one file per component section (component-button.md, ...)
 *   ios.md                    from docs/ios.md
 *   known-gaps.md             from docs/known-gaps.md
 * docs/components.md is split so that a change to one component uploads one small file, not all 95 KB, and an agent
 * can open just the component it needs. A link to another guideline file, or to a heading in one, keeps pointing at
 * that file; any other relative link becomes a GitHub URL. Code imports from the package (`'@yuanhhou/ds'`), as an app
 * does, not from the repository path some examples use (`'../components'`).
 *
 * Usage: node scripts/figma-guidelines.mjs   writes them to .figma-guidelines/ and lists each file's size and hash.
 * Upload with the Figma MCP (read the latest guidelines for the version token, then update_library_guidelines on
 * GLymoPHNnAmM4irCifF2Ei; patches for small changes), and delete a file Figma has that is no longer built here, such
 * as a removed component's. The change goes live when the library is published. */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'

const root = join(import.meta.dirname, '..')
const out = join(root, '.figma-guidelines')
const REPO = 'https://github.com/k619tw/yuanhhou-design-system/blob/main/'

const SOURCES = {
  'design-system-rules.md': 'design-system-rules.md',
  'components.md': 'docs/components.md',
  'ios.md': 'docs/ios.md',
  'known-gaps.md': 'docs/known-gaps.md',
}
const byPath = Object.fromEntries(Object.entries(SOURCES).map(([name, path]) => [path, name]))

/** GitHub's heading anchor: lower case, punctuation dropped, spaces to hyphens, repeats numbered. */
function headingAnchors(lines) {
  const seen = new Map()
  let fence = false
  return lines.map((line) => {
    if (/^\s*```/.test(line)) fence = !fence
    const heading = !fence && line.match(/^#{1,6} (.+)$/)
    if (!heading) return null
    const base = heading[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/ /g, '-')
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n ? `${base}-${n}` : base
  })
}

// Split docs/components.md: everything before the first component section stays in components.md.
const componentsText = readFileSync(join(root, SOURCES['components.md']), 'utf8')
const tableStart = componentsText.indexOf('| Component | Purpose |')
const tableEnd = componentsText.indexOf('\n\n', tableStart)
if (tableStart < 0 || tableEnd < 0) throw new Error('docs/components.md: the component table at the top is missing')
const componentAnchors = new Set([...componentsText.slice(tableStart, tableEnd).matchAll(/^\| \[[^\]]+\]\(#([a-z0-9-]+)\)/gm)].map((m) => m[1]))
const lines = componentsText.split('\n')
const anchors = headingAnchors(lines)
const parts = { 'components.md': [] }
const anchorFile = new Map() // heading anchor in docs/components.md -> guideline file
let current = 'components.md'
lines.forEach((line, i) => {
  if (line.startsWith('## ') && componentAnchors.has(anchors[i])) {
    current = `component-${anchors[i]}.md`
    parts[current] = []
  }
  if (anchors[i]) anchorFile.set(anchors[i], current)
  parts[current].push(line)
})
for (const anchor of componentAnchors) if (!parts[`component-${anchor}.md`]) throw new Error(`docs/components.md: no section for #${anchor}`)

/** The guideline file and anchor for a heading of docs/components.md, as seen from the file `inFile`. */
function componentsLink(anchor, inFile) {
  const file = anchor ? anchorFile.get(anchor) ?? 'components.md' : 'components.md'
  if (file === inFile) return anchor ? `#${anchor}` : file
  return componentAnchors.has(anchor) ? file : `${file}${anchor ? `#${anchor}` : ''}`
}

/** Rewrites relative Markdown links in `text`, which comes from `from` (repository path) and goes to `inFile`. */
function relink(text, from, inFile) {
  return text.replace(/\]\(([^)\s]+)\)/g, (match, target) => {
    if (/^[a-z]+:/i.test(target)) return match
    const [path, anchor] = target.split('#')
    const repoPath = path ? relative(root, normalize(join(root, dirname(from), path))) : from
    const hash = anchor ? `#${anchor}` : ''
    if (repoPath === SOURCES['components.md']) return `](${componentsLink(anchor, inFile)})`
    if (repoPath === from && !path) return match
    return byPath[repoPath] ? `](${byPath[repoPath]}${hash})` : `](${REPO}${repoPath}${hash})`
  })
}

const files = {}
for (const [name, path] of Object.entries(SOURCES)) {
  if (name === 'components.md') continue
  files[name] = relink(readFileSync(join(root, path), 'utf8'), path, name)
}
for (const [name, partLines] of Object.entries(parts)) {
  files[name] = relink(`${partLines.join('\n').replace(/\n+$/, '')}\n`, SOURCES['components.md'], name)
}
for (const name of Object.keys(files)) files[name] = files[name].replaceAll("from '../components'", "from '@yuanhhou/ds'")
const componentTable = files['components.md'].slice(files['components.md'].indexOf('| Component | Purpose |')).split('\n\n')[0]

files['README.md'] = `# yuanhhou design system: guidelines for DS - Components

These files are generated from the docs in the design system repository (${REPO.replace('/blob/main/', '')}) by \`scripts/figma-guidelines.mjs\`. Do not edit them in Figma: change the repository docs and upload them again.

One design system, drawn in Figma and built twice: React (\`@yuanhhou/ds\`) and SwiftUI (\`YuanhhouDSKit\`, iOS 17 or later). Colors come from the Tokens library, collection \`02 Semantics\`, in eight modes: Light, Dark, EVA Light, EVA Dark, Cedar Light, Cedar Dark, Mono Light and Mono Dark.

## Files
- \`design-system-rules.md\`: token layers, color pairing, icons, building in Figma and the native-first rule. Read it first.
- \`components.md\`: the conventions every component follows, and the component table.
- \`component-<name>.md\` (\`component-button.md\`, \`component-image-card.md\` ...): one file per component: when to use, properties, layout, color tokens, do, don't, accessibility and code. Open the one you are using.
- \`ios.md\`: the native iOS control or pattern for every component.
- \`known-gaps.md\`: what is missing or accepted on purpose. Read it before calling something a bug.

Each component in DS - Components also carries a short description (use, not for, rules, accessibility, code) and a link to its section of the docs on GitHub.

## Rules that always hold
- Platform suffix: no suffix = shared by web and iOS; \`(Web)\` = web only; \`(iOS)\` = the native iOS control shown with tokens. An iOS screen uses no-suffix and \`(iOS)\` components, never \`(Web)\`; a web screen the reverse. Set the frame's \`Platform\` mode to match (iOS draws SF Pro).
- Native first: when the platform has the control, use it styled with tokens; never redraw it. iOS has no checkbox or radio: use \`Toggle (iOS)\`, \`Picker (iOS)\` and \`Checkmark Row (iOS)\` rows inside \`List Section (iOS)\`.
- A Utility Icon is display only. An icon that triggers an action is an Icon Button with an accessible name.
- Bind every color to \`02 Semantics\` and follow the color pairing table in \`design-system-rules.md\`: never put a foreground on a surface it was not designed for, and never hardcode a color.
- Every UI string exists in English and Japanese.

## Components
${componentTable}
`

mkdirSync(out, { recursive: true })
for (const [name, text] of Object.entries(files)) {
  writeFileSync(join(out, name), text)
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 12)
  console.log(`${name.padEnd(24)} ${String(Buffer.byteLength(text)).padStart(7)} B  ${hash}`)
}
console.log(`\nWrote ${Object.keys(files).length} files to ${relative(root, out)}/`)
