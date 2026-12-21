/* Accessibility check for the web components, in every theme.
 *
 * Runs axe-core (WCAG 2.2 A and AA, plus axe's best practices) on every page of the demo catalog in the eight modes, the
 * same pages and modes the Visual workflow shoots, and fails on any violation. The Modal page is also checked with each
 * modal open, because a closed modal renders no content.
 *
 *   node scripts/a11y.mjs <dist>     check one build (a folder made by npm run build)
 *
 * Added after a Radio Group put aria-required on its fieldset, which ARIA does not allow there, and it shipped: the
 * portfolio ran axe on every pull request, the design system did not (docs/checks.md).
 *
 * One deliberate exception, narrowed to the elements it covers: the label and helper of a disabled Input are drawn in
 * foreground/disabled, below 4.5:1. WCAG 1.4.3 exempts text that is part of an inactive control. */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { MODES, launch, openInMode, serve, settle } from './visual.mjs'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')

/* Pages whose content only exists after an interaction: each entry opens one state, then the page is checked again. */
const STATES = {
  modal: [
    { name: 'confirm modal open', open: (page) => page.locator('main button.btn').nth(0).click() },
    { name: 'form modal open', open: (page) => page.locator('main button.btn').nth(1).click() },
  ],
}

async function check(page) {
  await page.addScriptTag({ content: axeSource })
  return page.evaluate(async (tags) => {
    const { violations } = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })
    const disabledInputPart = (node) => {
      const element = document.querySelector(node.target[0])
      return Boolean(element?.closest('.input')?.querySelector('.input__control:disabled'))
    }
    return violations
      .map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: (v.id === 'color-contrast' ? v.nodes.filter((n) => !disabledInputPart(n)) : v.nodes).map((n) => n.target.join(' ')),
      }))
      .filter((v) => v.nodes.length)
  }, TAGS)
}

async function run(dist) {
  const server = await serve(dist)
  const browser = await launch()
  const failures = []
  let checked = 0
  for (const mode of MODES) {
    const page = await openInMode(browser, server.url, mode)
    const ids = await page.$$eval('a.catalog__link', (links) => links.map((a) => a.getAttribute('href').replace(/^#\/?/, '')))
    for (const id of ids) {
      await page.evaluate((id) => { window.location.hash = `#/${id}` }, id)
      await page.waitForSelector('article.showcase-page')
      await settle(page)
      for (const state of [{ name: '' }, ...(STATES[id] ?? [])]) {
        if (state.open) {
          await state.open(page)
          await page.waitForSelector('dialog[open]')
        }
        for (const v of await check(page)) failures.push({ page: id, state: state.name, mode: mode.name, ...v })
        checked++
        if (state.open) {
          await page.keyboard.press('Escape')
          await page.waitForSelector('dialog[open]', { state: 'detached' }).catch(() => page.waitForFunction(() => !document.querySelector('dialog[open]')))
        }
      }
    }
    await page.close()
  }
  await browser.close()
  server.close()
  if (!failures.length) {
    console.log(`a11y: no axe violations in ${checked} checks (${MODES.length} modes, WCAG 2.2 AA and best practices).`)
    return
  }
  for (const f of failures) {
    console.error(`${f.page}${f.state ? ` (${f.state})` : ''}, ${f.mode}: [${f.impact}] ${f.id}: ${f.help}`)
    for (const n of f.nodes.slice(0, 5)) console.error(`    ${n}`)
  }
  console.error(`a11y: ${failures.length} violations. Fix them, or document a deliberate exception in docs/checks.md and narrow this check.`)
  process.exit(1)
}

const [dist] = process.argv.slice(2)
if (!dist) {
  console.error('Usage: node scripts/a11y.mjs <dist>')
  process.exit(2)
}
await run(dist)
