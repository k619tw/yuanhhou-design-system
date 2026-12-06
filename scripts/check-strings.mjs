#!/usr/bin/env node
/* Every UI string in English and Japanese (CLAUDE.md).
 *
 * The web strings are typed (`ja` must have every key of `en`, so the build fails on a gap). The iOS string catalogs
 * are not: Xcode adds a key with no Japanese and builds without a word, and the package test only checks the display
 * names. The demo app shipped "%lld selected" with no Japanese this way.
 *
 * This fails when any key in an iOS Localizable.xcstrings has no translated Japanese. Keys Xcode marked stale (no
 * longer in the code) and keys marked "Don't translate" are skipped.
 *
 * It also fails when a catalog is not in Xcode's own JSON layout. Xcode rewrites a catalog in that layout ("key" :
 * value, keys in its sort order, no newline at the end) as soon as it opens the project, so a catalog written any
 * other way (JSON.stringify, json.dump) changes on the Mac the moment Xcode opens it, and those changes then block
 * `git pull`. A key the code builds at run time (LocalizedStringKey(title)) is one Xcode cannot see: mark it
 * "extractionState" : "manual", or Xcode marks it stale on every build.
 *
 * Usage: node scripts/check-strings.mjs        (--fix rewrites every catalog in Xcode's layout) */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = join(import.meta.dirname, '..')
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', '.build', 'DerivedData'].includes(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (path.endsWith('.xcstrings')) out.push(path)
  }
  return out
}

/* Xcode's layout, matched byte for byte against catalogs Xcode saved: two-space indent, " : " between key and value,
   keys in ICU collation order (case-insensitive, punctuation first), an empty object as "{\n\n}", no final newline. */
const collator = new Intl.Collator('en', { numeric: true })
const xcodeJSON = (value, depth = 0) => {
  const pad = '  '.repeat(depth)
  if (Array.isArray(value)) {
    if (!value.length) return `[\n\n${pad}]`
    return `[\n${value.map((v) => `${pad}  ${xcodeJSON(v, depth + 1)}`).join(',\n')}\n${pad}]`
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort(collator.compare)
    if (!keys.length) return `{\n\n${pad}}`
    return `{\n${keys.map((k) => `${pad}  ${JSON.stringify(k)} : ${xcodeJSON(value[k], depth + 1)}`).join(',\n')}\n${pad}}`
  }
  return JSON.stringify(value)
}
const fix = process.argv.includes('--fix')

/* A localization counts when its string, or every plural or device variation of it, is translated. */
const translated = (unit) => {
  if (!unit) return false
  if (unit.stringUnit) return unit.stringUnit.state === 'translated' && unit.stringUnit.value !== ''
  if (unit.variations) return Object.values(unit.variations).every((cases) => Object.values(cases).every(translated))
  if (unit.substitutions) return true
  return false
}

const catalogs = walk(join(root, 'ios'))
const problems = []
let keys = 0
const unformatted = []
for (const file of catalogs) {
  const source = readFileSync(file, 'utf8')
  const catalog = JSON.parse(source)
  const formatted = xcodeJSON(catalog)
  if (formatted !== source) {
    if (fix) writeFileSync(file, formatted)
    else unformatted.push(relative(root, file))
  }
  const { strings } = catalog
  for (const [key, entry] of Object.entries(strings)) {
    if (entry.extractionState === 'stale' || entry.shouldTranslate === false || key.trim() === '') continue
    keys++
    if (!translated(entry.localizations?.ja)) problems.push(`${relative(root, file)}: "${key}" has no Japanese`)
  }
}

if (unformatted.length) {
  console.error(`check-strings: ${unformatted.length} catalog${unformatted.length === 1 ? ' is' : 's are'} not in Xcode's layout, so Xcode will rewrite ${unformatted.length === 1 ? 'it' : 'them'} on the Mac:\n`)
  for (const f of unformatted) console.error(`- ${f}`)
  console.error('\nRun node scripts/check-strings.mjs --fix and commit the result.\n')
}
if (problems.length) {
  console.error(`check-strings: ${problems.length} iOS string${problems.length === 1 ? '' : 's'} without Japanese:\n`)
  for (const p of problems) console.error(`- ${p}`)
  console.error('\nAdd the Japanese in the String Catalog (Xcode) or in the .xcstrings JSON, state "translated".')
  process.exit(1)
}
if (unformatted.length) process.exit(1)
console.log(`check-strings: all ${keys} iOS strings in ${catalogs.length} catalog${catalogs.length === 1 ? "" : "s"} have Japanese, in Xcode's layout${fix ? ' (rewritten)' : ''}.`)
