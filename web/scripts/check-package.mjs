/* Package check: what apps download from @yuanhhou/ds stays small and loads nothing they did not ask for.
 * Run after npm run build:lib (CI: the Checks workflow).
 *
 *   1. Size budgets, gzipped: lib/index.js and lib/style.css. Raise a budget only on purpose, in a pull request that
 *      says why. Today (2.3.0) they are about 7 KB and 12 KB; Video Player
 *      added about 2 KB and 0.7 KB, and the code for a film with no background is a file of its own, loaded only for one.
 *   2. style.css imports no remote URL. Before 2.0 it pulled all of Material Symbols (1.4 MB) through a
 *      render-blocking @import; fonts are now the app's choice (fontHrefs() or fonts.css).
 *   3. fonts.css is exactly fontHrefs(), so the two ways to load fonts never disagree.
 *   4. The web icon list (dsIconNames) is the iOS one (DSIcon), and every icon a component draws is in it.
 *   5. Tree-shaking: an app that imports Button alone gets about 0.5 KB, not the whole kit. A top-level call such as
 *      forwardRef() kept Link in every bundle before 2.0.
 * See docs/checks.md. */
import { readFileSync } from 'node:fs'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

const web = resolve(import.meta.dirname, '..')
const lib = join(web, 'lib')
const kb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`
const gz = (file) => gzipSync(readFileSync(join(lib, file)), { level: 9 }).length
const problems = []
const notes = []

// 1. Budgets (gzip, bytes).
const BUDGETS = { 'index.js': 8 * 1024, 'style.css': 13 * 1024 }
for (const [file, budget] of Object.entries(BUDGETS)) {
  const size = gz(file)
  notes.push(`${file} ${kb(size)} gzip (budget ${kb(budget)})`)
  if (size > budget) problems.push(`lib/${file} is ${kb(size)} gzipped, over its ${kb(budget)} budget.`)
}

// 2. No remote @import in style.css.
const css = readFileSync(join(lib, 'style.css'), 'utf8')
const remote = [...css.matchAll(/@import\s+(?:url\()?['"]?(https?:[^'")\s]+)/g)].map((m) => m[1])
if (remote.length) problems.push(`lib/style.css imports ${remote.join(', ')}. Load web fonts from the app (fontHrefs() or fonts.css), not the style sheet.`)

// 3. fonts.css matches fontHrefs().
const fonts = await import(join(lib, 'fonts.js'))
const fontsCss = readFileSync(join(lib, 'fonts.css'), 'utf8')
const imported = [...fontsCss.matchAll(/@import url\('([^']+)'\)/g)].map((m) => m[1])
if (JSON.stringify(imported) !== JSON.stringify(fonts.fontHrefs())) problems.push('lib/fonts.css does not match fontHrefs(). Run npm run build:lib.')

// 4. Icon names: web and iOS.
const swift = readFileSync(join(web, '..', 'ios/YuanhhouDSKit/Sources/YuanhhouDSKit/Tokens/DSIcon.swift'), 'utf8')
const cases = swift.match(/enum DSIcon[^{]*\{([\s\S]*?)\n\s*public var/)[1]
const iosNames = [...cases.matchAll(/case ([^\n]+)/g)]
  .flatMap((m) => m[1].split(','))
  .map((c) => c.trim())
  .filter(Boolean)
  .map((c) => (c.includes('=') ? c.split('=')[1].trim().replaceAll('"', '') : c))
const webNames = [...fonts.dsIconNames]
const missingOnIos = webNames.filter((n) => !iosNames.includes(n))
const missingOnWeb = iosNames.filter((n) => !webNames.includes(n))
if (missingOnIos.length || missingOnWeb.length) problems.push(`Icon lists differ. Only on web: ${missingOnIos.join(', ') || 'none'}. Only on iOS (DSIcon): ${missingOnWeb.join(', ') || 'none'}.`)
const outside = fonts.dsComponentIconNames.filter((n) => !webNames.includes(n))
if (outside.length) problems.push(`Components draw icons that are not Utility Icons: ${outside.join(', ')}.`)
notes.push(`${webNames.length} icons, the same on web and iOS`)

// 5. Tree-shaking: bundle Button alone, the way an app's bundler would.
const tmp = mkdtempSync(join(tmpdir(), 'ds-shake-'))
try {
  const entry = join(tmp, 'entry.js')
  writeFileSync(entry, `export { Button } from ${JSON.stringify(join(lib, 'index.js'))}\n`)
  const [out] = await build({
    configFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ['es'], fileName: 'entry' },
      rolldownOptions: { external: ['react', 'react/jsx-runtime', 'react-dom'] },
    },
  })
  const code = out.output.filter((o) => o.type === 'chunk').map((o) => o.code).join('\n')
  const size = gzipSync(code, { level: 9 }).length
  notes.push(`Button alone ${kb(size)} gzip`)
  if (size > 1024 || /\bforwardRef\b|"link"|'link'/.test(code)) problems.push(`Button alone bundles to ${kb(size)} gzipped and pulls in other components: something in lib/index.js runs at the top level.`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

if (problems.length) {
  for (const p of problems) console.error(`check-package: ${p}`)
  process.exit(1)
}
console.log(`check-package: ${notes.join('; ')}.`)
