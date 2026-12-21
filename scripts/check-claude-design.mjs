#!/usr/bin/env node
/* Claude Design holds a copy of the design system (claude-design/README.md): tokens, the component bundle, its types
 * and the docs, so a prototype there uses the real components. Each release re-syncs it before the release commit
 * reaches main, and claude-design/synced.json records what it holds. This check fails when that record is behind:
 *   - another version than web/package.json (a release that skipped the sync), or
 *   - another tokens/colors.json than the repository's (colours or a theme changed since the sync).
 * The release workflow runs it before it tags and publishes, and /release runs it before the push. Pull requests do
 * not: between releases Claude Design stays on the last release.
 *
 * Usage: node scripts/check-claude-design.mjs            check
 *        node scripts/check-claude-design.mjs --record   after a sync: write the version, the colours hash and the date */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const RECORD = join(root, 'claude-design/synced.json')
const version = JSON.parse(readFileSync(join(root, 'web/package.json'), 'utf8')).version
const colors = createHash('sha256').update(readFileSync(join(root, 'tokens/colors.json'))).digest('hex').slice(0, 16)

if (process.argv[2] === '--record') {
  const date = new Date().toISOString().slice(0, 10)
  writeFileSync(RECORD, JSON.stringify({ version, colors, date }, null, 2) + '\n')
  console.log(`claude-design: recorded ${version} (colours ${colors}, ${date}) in claude-design/synced.json`)
  process.exit(0)
}

const synced = JSON.parse(readFileSync(RECORD, 'utf8'))
const problems = []
if (synced.version !== version) problems.push(`Claude Design holds ${synced.version}, the package is ${version}`)
if (synced.colors !== colors) problems.push(`tokens/colors.json changed since the last sync (${synced.date})`)
if (problems.length) {
  console.error(`claude-design: ${problems.join('; ')}.\nRe-sync it (claude-design/README.md), then run node scripts/check-claude-design.mjs --record and commit claude-design/synced.json.`)
  process.exit(1)
}
console.log(`claude-design: Claude Design holds ${version}, with the repository's colours.`)
