// Renders a Claude Design preview.html locally with React 18, bundle.js, bundle.css and the repo's token CSS, and
// prints any page error. usage: node claude-design/preview-check.cjs <out> <Component> <shot.png> [data-theme]
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const [, , proj, comp, out, theme = 'light'] = process.argv
const S = path.join(__dirname, '../web/src/styles/')
const bundleCss = fs.readFileSync(path.join(proj, 'components/bundle.css'), 'utf8')
// The bundle's @imports (fonts) must come first, so they are taken out and put at the top.
const imports = (bundleCss.match(/@import url\('[^']+'\);|@import "[^"]+";/g) || []).join('')
const css = imports + ['primitives.css', 'colors.css', 'tokens.css', 'shape.css'].map((f) => fs.readFileSync(S + f, 'utf8')).join('\n') + bundleCss
// React's exports map hides umd/, so the files are read from the package folder.
const umd = (p) => { const [pkg, ...rest] = p.split('/'); return fs.readFileSync(path.join(path.dirname(require.resolve(`${pkg}/package.json`)), ...rest), 'utf8') }
let html = fs.readFileSync(path.join(proj, 'components', comp, 'preview.html'), 'utf8')
const head = `<style>${css}</style><script>${umd('react/umd/react.production.min.js')}</script><script>${umd('react-dom/umd/react-dom.production.min.js')}</script><script>${fs.readFileSync(path.join(proj, 'components/bundle.js'), 'utf8')}</script>`
html = html.replace('<head>', `<head>${head}`).replace('<html>', `<html data-theme="${theme}">`)
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 760, height: 560 } })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.setContent(html)
  await p.waitForTimeout(4000)
  console.log('errors', errs)
  await p.screenshot({ path: out })
  await b.close()
})()
