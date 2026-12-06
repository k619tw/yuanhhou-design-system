#!/usr/bin/env node
/* Is the Tokens library published? Compares tokens/colors.json (exported from the Tokens file itself) with what apps
 * get from the published library (tokens/.published.json, written from export-published.js).
 *
 * Figma has no API to publish a library, so publishing stays a click (Assets > Libraries > Publish in the Tokens file).
 * This makes the click checkable: if a colour, corner or font was changed and exported but not published, Figma files
 * that use the library (DS - Components, iOS System Components, the portfolio) still show the old value, and this fails
 * with the tokens and modes that differ.
 *
 * Usage: run export-published.js with use_figma on DS - Components, save the result as tokens/.published.json, then
 *   node tokens/check-published.mjs [published.json] */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const here = import.meta.dirname
const exported = JSON.parse(readFileSync(join(here, 'colors.json'), 'utf8'))
const published = JSON.parse(readFileSync(process.argv[2] ?? join(here, '.published.json'), 'utf8'))

const differences = []
for (const group of ['colors', 'radii', 'fonts']) {
  const a = exported[group] ?? {}
  const b = published[group] ?? {}
  for (const name of Object.keys(a)) {
    if (!(name in b)) { differences.push(`${name}: in colors.json, not in the published library (new, not published)`); continue }
    for (const mode of exported.modes) {
      const x = String(a[name][mode]).toUpperCase()
      const y = String(b[name][mode]).toUpperCase()
      if (x !== y) differences.push(`${name} (${mode}): colors.json ${a[name][mode]}, published ${b[name][mode]}`)
    }
  }
  for (const name of Object.keys(b)) if (!(name in a)) differences.push(`${name}: in the published library, not in colors.json (removed or renamed, not published; or colors.json not exported)`)
}

if (differences.length) {
  console.error(`check-published: the published Tokens library and colors.json differ in ${differences.length} place${differences.length === 1 ? '' : 's'}:\n`)
  for (const d of differences.slice(0, 40)) console.error(`- ${d}`)
  if (differences.length > 40) console.error(`- and ${differences.length - 40} more`)
  console.error('\nPublish the Tokens library in Figma (Assets > Libraries > Publish), accept the update in DS - Components, then run this again.')
  process.exit(1)
}
const count = Object.keys(exported.colors).length + Object.keys(exported.radii ?? {}).length + Object.keys(exported.fonts ?? {}).length
console.log(`check-published: all ${count} tokens in colors.json match the published Tokens library in ${exported.modes.length} modes.`)
