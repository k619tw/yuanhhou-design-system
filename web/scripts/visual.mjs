/* Visual regression for the web components, in every theme.
 *
 * Every page of the demo catalog (the four foundations and every component page) is shot in the eight modes (Blue, EVA,
 * Cedar and Mono, each Light and Dark), and two builds are compared pixel by pixel. On a pull request the two builds are the
 * base branch and the pull request, built and shot on the same runner, so fonts and rendering match and no screenshot
 * is ever stored in git (.github/workflows/visual.yml).
 *
 * A change is fine when it was meant: the pull request lists the pages it changes under a "Visual changes" heading in
 * its description ("Button", "Icon Button", or "all" for a token change). A changed page that is not listed fails the
 * check, so a change that ripples into a component nobody touched is caught before it merges.
 *
 *   node scripts/visual.mjs shoot <dist> <out>                  shoot one build (a folder made by npm run build)
 *   node scripts/visual.mjs compare <before> <after> <report>   compare two shoots; writes <report>/index.html
 *
 * compare exits 1 when a changed page is not listed. It reads the description from PR_BODY (text) or, in GitHub
 * Actions, from the pull request event; with neither, every change is reported and none fails.
 * Locally: npm run visual (shoots this checkout and origin/main, then compares; see docs/checks.md). */
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

export const MODES = [
  { id: 'light', theme: 'default', appearance: 'light', name: 'Blue Light' },
  { id: 'dark', theme: 'default', appearance: 'dark', name: 'Blue Dark' },
  { id: 'eva-light', theme: 'eva', appearance: 'light', name: 'EVA Light' },
  { id: 'eva-dark', theme: 'eva', appearance: 'dark', name: 'EVA Dark' },
  { id: 'cedar-light', theme: 'cedar', appearance: 'light', name: 'Cedar Light' },
  { id: 'cedar-dark', theme: 'cedar', appearance: 'dark', name: 'Cedar Dark' },
  { id: 'mono-light', theme: 'mono', appearance: 'light', name: 'Mono Light' },
  { id: 'mono-dark', theme: 'mono', appearance: 'dark', name: 'Mono Dark' },
]
const VIEWPORT = { width: 1024, height: 768 }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webm': 'video/webm', '.woff2': 'font/woff2', '.json': 'application/json' }

/* A static server for a built demo (hash routes, so every path is a file or index.html). */
export function serve(dist) {
  const root = resolve(dist)
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let file = join(root, path)
    if (!file.startsWith(root) || !existsSync(file) || path.endsWith('/')) file = join(root, 'index.html')
    const type = TYPES[extname(file)] ?? 'application/octet-stream'
    const body = readFileSync(file)
    // A part of a file, so a film can jump to a chapter.
    const [, from, to] = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/) ?? []
    if (from && Number(from) < body.length) {
      const last = Math.min(Number(to || body.length), body.length - 1)
      res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${from}-${last}/${body.length}` })
      return res.end(body.subarray(Number(from), last + 1))
    }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes' })
    res.end(body)
  })
  return new Promise((done) => server.listen(0, () => done({ url: `http://localhost:${server.address().port}/`, close: () => server.close() })))
}

/* The brand fonts come from Google Fonts, whose servers do not all answer one URL from the same cache. Every font
   response is saved the first time and replayed after that, so both builds (and both shoots of one run) draw text with
   exactly the same files, whatever the servers do in between. */
const FONT_HOSTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//
const FONT_CACHE = resolve(process.env.VISUAL_FONT_CACHE ?? join(import.meta.dirname, '..', '.visual', 'fonts'))
async function replayFonts(page) {
  mkdirSync(FONT_CACHE, { recursive: true })
  await page.route(FONT_HOSTS, async (route) => {
    const file = join(FONT_CACHE, createHash('sha1').update(route.request().url()).digest('hex'))
    if (!existsSync(file)) {
      const response = await route.fetch()
      if (!response.ok()) return route.fulfill({ response })
      const { 'content-type': type = 'application/octet-stream' } = response.headers()
      writeFileSync(file, await response.body())
      writeFileSync(`${file}.type`, type)
    }
    await route.fulfill({ status: 200, body: readFileSync(file), headers: { 'content-type': readFileSync(`${file}.type`, 'utf8'), 'access-control-allow-origin': '*' } })
  })
}

/* Chromium on Linux hints text to whole pixels by default, so a label's width depends on the runner's font settings
   (the same Toggle label measured 2 px wider on GitHub than in a local run). Without hinting, text uses the font's own
   fractional advances everywhere, as Figma does, so widths match between machines and against Figma.
   Text is smoothed in grey, not in colour: the runner's font settings turn on subpixel (LCD) smoothing, whose blue and
   yellow fringes reached one pixel further on some shots than others. The Link page failed on a single fringe pixel
   at the left edge of "Body 1" in Blue Dark, on two pull requests that did not touch it (#21, #23). */
export const launch = () => chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text'] })

/* Opens the demo in one mode: the shell's own Theme and Appearance menus, then waits for the brand's web fonts.
   With `optional`, a build whose Theme menu does not have the mode's brand yet (main, while a pull request adds a
   brand) gives null instead of failing. */
export async function openInMode(browser, url, mode, { scale = 1, optional = false } = {}) {
  const page = await browser.newPage({ viewport: VIEWPORT, reducedMotion: 'reduce', deviceScaleFactor: scale })
  await replayFonts(page)
  await page.goto(url)
  if (optional && !(await page.locator(`#theme option[value="${mode.theme}"]`).count())) {
    await page.close()
    return null
  }
  await page.selectOption('#theme', mode.theme)
  await page.selectOption('#appearance', mode.appearance)
  await settle(page)
  return page
}

export async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    await document.fonts.ready
    // A page moves focus to its title for screen readers; the focus ring is not part of the picture.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  })
}

/* The page ids, read from the build itself: the catalog's links. */
async function pageIds(page) {
  return page.$$eval('a.catalog__link', (links) => links.map((a) => a.getAttribute('href').replace(/^#\/?/, '')))
}

async function shoot(dist, out) {
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  const server = await serve(dist)
  const browser = await launch()
  const titles = {}
  let count = 0
  for (const mode of MODES) {
    const page = await openInMode(browser, server.url, mode, { optional: true })
    if (!page) {
      console.log(`visual: this build has no ${mode.name} mode yet, skipped (its screenshots count as new)`)
      continue
    }
    for (const id of await pageIds(page)) {
      await page.evaluate((id) => { window.location.hash = `#/${id}` }, id)
      await page.waitForSelector('article.showcase-page')
      await settle(page)
      titles[id] = await page.$eval('article.showcase-page h1, article.showcase-page h2', (h) => h.textContent.trim()).catch(() => id)
      // The demo's own menus (language, theme, appearance, density) are native selects, not design system components.
      // Chromium draws a select's text a pixel higher or lower depending on when the brand font finished loading, so
      // they are masked: otherwise every page "changes" in whichever mode the font loads late.
      await page.screenshot({ path: join(out, `${id}--${mode.id}.png`), fullPage: true, animations: 'disabled', caret: 'hide', mask: [page.locator('select')], maskColor: '#808080' })
      count++
    }
    await page.close()
  }
  writeFileSync(join(out, 'pages.json'), JSON.stringify(titles, null, 2))
  await browser.close()
  server.close()
  console.log(`visual: ${count} screenshots of ${Object.keys(titles).length} pages in ${MODES.length} modes -> ${out}`)
}

/* Pixels that differ, after pixelmatch's anti-aliasing allowance. Different sizes count the whole difference. */
export function diffImages(a, b) {
  const width = Math.max(a.width, b.width)
  const height = Math.max(a.height, b.height)
  const pad = (img) => {
    if (img.width === width && img.height === height) return img
    const out = new PNG({ width, height })
    out.data.fill(0)
    PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0)
    return out
  }
  const diff = new PNG({ width, height })
  const pixels = pixelmatch(pad(a).data, pad(b).data, diff.data, width, height, { threshold: 0.1 })
  return { pixels, ratio: pixels / (width * height), diff, sizeChanged: a.width !== b.width || a.height !== b.height }
}

/* The page names listed under a "Visual changes" heading in the pull request description. */
export function listedChanges(body) {
  if (!body) return null
  const lines = body.split(/\r?\n/)
  const start = lines.findIndex((l) => /^#+\s*visual changes\b/i.test(l.trim()))
  if (start < 0) return new Set()
  const names = new Set()
  for (const line of lines.slice(start + 1)) {
    if (/^#+\s/.test(line.trim())) break
    const m = line.match(/^\s*[-*]\s+(.+)$/)
    if (m) for (const part of m[1].split(/[,;]/)) names.add(norm(part.replace(/[`*_]/g, '').replace(/\(.*\)/, '')))
  }
  return names
}
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function prBody() {
  if (process.env.PR_BODY !== undefined) return process.env.PR_BODY
  const event = process.env.GITHUB_EVENT_PATH
  if (event && existsSync(event)) return JSON.parse(readFileSync(event, 'utf8')).pull_request?.body ?? null
  return null
}

function compare(before, after, report) {
  rmSync(report, { recursive: true, force: true })
  mkdirSync(join(report, 'img'), { recursive: true })
  const titles = { ...JSON.parse(readFileSync(join(before, 'pages.json'), 'utf8')), ...JSON.parse(readFileSync(join(after, 'pages.json'), 'utf8')) }
  const shots = (dir) => new Set(readdirSync(dir).filter((f) => f.endsWith('.png')))
  const a = shots(before)
  const b = shots(after)
  const changed = []
  const added = [...b].filter((f) => !a.has(f))
  const removed = [...a].filter((f) => !b.has(f))
  for (const file of [...b].filter((f) => a.has(f)).sort()) {
    const result = diffImages(PNG.sync.read(readFileSync(join(before, file))), PNG.sync.read(readFileSync(join(after, file))))
    if (!result.pixels && !result.sizeChanged) continue
    const [id, mode] = file.replace(/\.png$/, '').split('--')
    copyFileSync(join(before, file), join(report, 'img', `before-${file}`))
    copyFileSync(join(after, file), join(report, 'img', `after-${file}`))
    writeFileSync(join(report, 'img', `diff-${file}`), PNG.sync.write(result.diff))
    changed.push({ id, mode, file, pixels: result.pixels, ratio: result.ratio, sizeChanged: result.sizeChanged })
  }

  const listed = listedChanges(prBody())
  const all = listed && (listed.has('all') || listed.has('everything'))
  const pageIdsChanged = [...new Set(changed.map((c) => c.id))]
  const unlisted = listed && !all ? pageIdsChanged.filter((id) => !listed.has(norm(id)) && !listed.has(norm(titles[id] ?? id))) : []
  const modeName = (id) => MODES.find((m) => m.id === id)?.name ?? id

  // The report: one row per changed page and mode, before, after and the differing pixels in red.
  const rows = changed
    .map((c) => `<section><h2>${titles[c.id] ?? c.id} · ${modeName(c.mode)}${unlisted.includes(c.id) ? ' <mark>not listed</mark>' : ''}</h2><p>${c.pixels.toLocaleString()} pixels differ (${(c.ratio * 100).toFixed(2)}%)${c.sizeChanged ? ', and the page changed size' : ''}</p><div class="row"><figure><figcaption>Before</figcaption><img src="img/before-${c.file}"></figure><figure><figcaption>After</figcaption><img src="img/after-${c.file}"></figure><figure><figcaption>Difference</figcaption><img src="img/diff-${c.file}"></figure></div></section>`)
    .join('\n')
  writeFileSync(
    join(report, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Visual changes</title><style>body{font:14px system-ui;margin:24px;color:#1b1b1f}h1{font-size:20px}h2{font-size:16px;margin:32px 0 4px}.row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-items:start}figure{margin:0}img{width:100%;border:1px solid #ccc}mark{background:#ffd7d7;padding:0 4px}</style><h1>Visual changes: ${pageIdsChanged.length} page${pageIdsChanged.length === 1 ? '' : 's'} changed, in ${changed.length} screenshot${changed.length === 1 ? '' : 's'}</h1>${added.length ? `<p>New: ${added.join(', ')}</p>` : ''}${removed.length ? `<p>Removed: ${removed.join(', ')}</p>` : ''}${rows || '<p>No page changed.</p>'}`,
  )
  writeFileSync(join(report, 'summary.json'), JSON.stringify({ changed, added, removed, unlisted }, null, 2))

  // The job summary (GitHub Actions) and the console say the same thing.
  const lines = []
  if (!changed.length) lines.push(`No visual change in ${b.size} screenshots (${MODES.length} modes).`)
  else {
    lines.push(`${pageIdsChanged.length} page${pageIdsChanged.length === 1 ? '' : 's'} changed:`, '', '| Page | Modes | Listed |', '|---|---|---|')
    for (const id of pageIdsChanged) {
      const modes = changed.filter((c) => c.id === id).map((c) => `${modeName(c.mode)} (${(c.ratio * 100).toFixed(2)}%)`).join(', ')
      lines.push(`| ${titles[id] ?? id} | ${modes} | ${listed === null ? 'n/a' : unlisted.includes(id) ? 'no' : 'yes'} |`)
    }
    lines.push('', 'Before, after and the difference for each: the "visual-report" artifact of this run (open index.html).')
  }
  if (added.length) {
    const newModes = [...new Set(added.map((f) => f.replace(/\.png$/, '').split('--')[1]))].filter((m) => ![...a].some((f) => f.endsWith(`--${m}.png`)))
    const newPages = [...new Set(added.filter((f) => !newModes.some((m) => f.endsWith(`--${m}.png`))).map((f) => f.split('--')[0]))]
    if (newModes.length) lines.push('', `New modes (no base to compare): ${newModes.map(modeName).join(', ')}`)
    if (newPages.length) lines.push('', `New pages (no base to compare): ${newPages.join(', ')}`)
  }
  if (unlisted.length) lines.push('', `Not listed under "Visual changes" in the pull request description: ${unlisted.map((id) => titles[id] ?? id).join(', ')}. If the change is meant, add them there (or "all" for a token change); if not, fix the code.`)
  const text = lines.join('\n')
  console.log(text)
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `## Visual regression\n\n${text}\n`, { flag: 'a' })
  if (unlisted.length) process.exit(1)
}

/* npm run visual: this checkout against origin/main, the same steps as the workflow. The report and the screenshots go
   in web/.visual/ (ignored by git). */
async function local() {
  const { execSync } = await import('node:child_process')
  const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' })
  const web = resolve(import.meta.dirname, '..')
  const work = join(web, '.visual')
  const base = join(work, 'base')
  rmSync(work, { recursive: true, force: true })
  run('git fetch origin main', web)
  run(`git worktree add --detach "${base}" origin/main`, web)
  try {
    run('npm ci --no-audit --no-fund && npm run build', join(base, 'web'))
    run('npm run build', web)
    await shoot(join(base, 'web', 'dist'), join(work, 'before'))
    await shoot(join(web, 'dist'), join(work, 'after'))
  } finally {
    run(`git worktree remove --force "${base}"`, web)
  }
  compare(join(work, 'before'), join(work, 'after'), join(work, 'report'))
  console.log(`Report: ${join(work, 'report', 'index.html')}`)
}

// The commands run only when this file is run, not when figma-parity.mjs imports it.
const [command, ...args] = import.meta.url === pathToFileURL(process.argv[1]).href ? process.argv.slice(2) : []
if (command === 'shoot' && args.length === 2) await shoot(args[0], args[1])
else if (command === 'compare' && args.length === 3) compare(...args)
else if (command === 'local') await local()
else if (command) {
  console.error('Usage: node scripts/visual.mjs shoot <dist> <out> | compare <before> <after> <report> | local')
  process.exit(2)
}
