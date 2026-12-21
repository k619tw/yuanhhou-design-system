// Builds the Claude Design components/bundle.js from web/lib/index.js (run `npm run build:lib` in web/ first).
// React, ReactDOM and the JSX runtime are shimmed to the page's window.React (React 18 in Claude Design).
// usage: node claude-design/bundle.mjs <out>/components/bundle.js
import * as esbuild from 'esbuild'
import fs from 'node:fs'
const out = process.argv[2]
const here = (p) => new URL(p, import.meta.url).pathname
const shim = { name: 'shim', setup(b) {
  b.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: here('./shims/shim-jsx.js') }))
  b.onResolve({ filter: /^react$/ }, () => ({ path: here('./shims/shim-react.js') }))
  b.onResolve({ filter: /^react-dom(\/client)?$/ }, () => ({ path: here('./shims/shim-react-dom.js') }))
} }
const r = await esbuild.build({ entryPoints: [here('../web/lib/index.js')], bundle: true, format: 'iife', globalName: 'YuanhhouDS', write: false, plugins: [shim], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning' })
const code = r.outputFiles[0].text
const names = [...code.matchAll(/^    (\w+): \(\) => \w+,?$/gm)].map((m) => m[1]).filter((n) => /^[A-Z]/.test(n))
const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: 'YuanhhouDS', components: names.map((name) => ({ name })) })} */\n`
if (code.includes('</script') || code.includes('<!--')) throw new Error('forbidden literal')
fs.writeFileSync(out, header + code)
console.log(names.join(','))
