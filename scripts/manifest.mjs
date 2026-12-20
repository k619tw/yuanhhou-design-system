#!/usr/bin/env node
/* Component manifests: one JSON file per component in manifest/, read by people, agents and tools.
 *
 * A component's guidance lived in four places that drifted apart: docs/components.md, the Figma doc frame, the Figma
 * description and the library guidelines. In December 2026 the descriptions still taught the library from before 0.5,
 * the Badge doc said `Show icon` was off when Figma has it on, and the Image Card doc called its `Image` slot `Media`.
 * A manifest holds what a tool needs to use a component (Figma properties, web props, iOS code, examples as element
 * trees) and the guidance (when to use, do, don't, accessibility). This script writes from it:
 *   - in docs/components.md, the component's When to use, Do, Don't and Accessibility lists and its Properties table;
 *   - web/src/manifest.check.tsx, which `npm run build` type-checks: every prop the component adds is in the manifest,
 *     each enum has exactly the manifest's values, optional and required match, and every example compiles;
 *   - the Figma description (`--figma-apply`), in the shape every component uses.
 * It also checks the defaults against the component's source, and the examples' props and icon names.
 *
 * Usage, from the repo root:
 *   node scripts/manifest.mjs                 write docs/components.md and web/src/manifest.check.tsx
 *   node scripts/manifest.mjs --check         fail if either is out of date or a manifest is wrong (CI runs this)
 *   node scripts/manifest.mjs --figma-script  print a read-only use_figma script; save what it returns as
 *                                             manifest/.figma.json (ignored by git)
 *   node scripts/manifest.mjs --figma manifest/.figma.json
 *                                             fail if Figma's properties, variant count, description or docs link
 *                                             differ from the manifests
 *   node scripts/manifest.mjs --figma-apply   print a use_figma script that sets each description and docs link */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const DOCS = 'docs/components.md'
const TSX = 'web/src/manifest.check.tsx'
const REPO = 'https://github.com/k619tw/yuanhhou-design-system/blob/main/'
const read = (path) => readFileSync(join(root, path), 'utf8')

const manifests = readdirSync(join(root, 'manifest'))
  .filter((f) => f.endsWith('.json') && f !== 'schema.json' && !f.startsWith('.'))
  .sort()
  .map((f) => ({ file: `manifest/${f}`, ...JSON.parse(read(`manifest/${f}`)) }))

const problems = []
const fail = (m, message) => problems.push(`${m.file}: ${message}`)

// What exists.
const docs = read(DOCS)
const iconLine = docs.match(/### Icons \(v1, \d+\)\n(.+)\n/)
const icons = new Set([...(iconLine?.[1] ?? '').matchAll(/`([a-z_]+)`/g)].map((m) => m[1]))
const exportsList = new Set([...read('web/src/components/index.ts').matchAll(/^export \{ ([^}]+) \}/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim())))
const byComponent = new Map(manifests.map((m) => [m.web.component, m]))

// ---- validate ----
const PROP_TYPES = new Set(['enum', 'boolean', 'string', 'icon', 'node', 'object'])
const FIGMA_TYPES = new Set(['VARIANT', 'TEXT', 'BOOLEAN', 'INSTANCE_SWAP', 'SLOT'])
for (const m of manifests) {
  for (const key of ['name', 'anchor', 'platforms', 'summary', 'figma', 'web', 'ios', 'examples', 'whenToUse', 'do', 'dont', 'accessibility']) {
    if (m[key] === undefined) fail(m, `missing "${key}"`)
  }
  if (!['shared', 'web', 'ios'].includes(m.platforms)) fail(m, `platforms is "${m.platforms}"`)
  if (!exportsList.has(m.web.component)) fail(m, `web.component ${m.web.component} is not exported from web/src/components/index.ts`)
  const figmaNames = new Set(m.figma.properties.map((p) => p.name))
  for (const p of m.figma.properties) {
    if (!FIGMA_TYPES.has(p.type)) fail(m, `Figma property ${p.name} has type ${p.type}`)
    if (p.type === 'VARIANT' && !p.options?.includes(p.default)) fail(m, `Figma property ${p.name}: default ${p.default} is not one of its options`)
    if (p.type === 'BOOLEAN' && typeof p.default !== 'boolean') fail(m, `Figma property ${p.name} needs a true or false default`)
  }
  for (const p of m.web.props) {
    if (!PROP_TYPES.has(p.type)) fail(m, `prop ${p.name} has type ${p.type}`)
    if (p.type === 'enum' && !p.values?.length) fail(m, `enum prop ${p.name} has no values`)
    if (p.type === 'enum' && p.default !== undefined && !p.values.includes(p.default)) fail(m, `prop ${p.name}: default ${p.default} is not one of its values`)
    if (p.figma && !figmaNames.has(p.figma)) fail(m, `prop ${p.name} maps to Figma property "${p.figma}", which the manifest does not list`)
  }
  for (const ex of m.examples) checkElement(m, ex.tree, `example "${ex.name}"`)
  checkDefaults(m)
}

function checkElement(m, el, where) {
  if (typeof el === 'string') {
    if (/[<>{}]/.test(el)) fail(m, `${where}: text "${el}" holds < > { or }`)
    return
  }
  const isHtml = /^[a-z][a-z0-9]*$/.test(el.type)
  if (!isHtml && !exportsList.has(el.type)) fail(m, `${where}: ${el.type} is not an HTML element or a DS export`)
  const target = byComponent.get(el.type)
  for (const [name, value] of Object.entries(el.props ?? {})) {
    if (value && typeof value === 'object') checkElement(m, value, `${where}, ${el.type}.${name}`)
    if (!target) continue
    const prop = target.web.props.find((p) => p.name === name)
    if (!prop) { fail(m, `${where}: ${el.type} has no prop ${name} in its manifest`); continue }
    if (prop.type === 'enum' && !prop.values.includes(value)) fail(m, `${where}: ${el.type} ${name}="${value}" is not one of ${prop.values.join(', ')}`)
    if (prop.type === 'icon' && !icons.has(value)) fail(m, `${where}: icon "${value}" is not one of the ${icons.size} Utility Icons`)
  }
  for (const child of el.children ?? []) checkElement(m, child, where)
}

/** Defaults in the component's parameter list (`variant = 'primary'`, `titleAs: Title = 'h3'`) against the manifest. */
function checkDefaults(m) {
  const name = m.web.component
  let source
  try { source = read(`web/src/components/${name}/${name}.tsx`) } catch { return fail(m, `web/src/components/${name}/${name}.tsx not found`) }
  const start = source.indexOf(`export function ${name}(`)
  const end = source.indexOf('}:', start)
  if (start < 0 || end < 0) return fail(m, `could not find the parameter list of ${name}`)
  const params = source.slice(start, end)
  const found = new Map([...params.matchAll(/(\w+)(?:\s*:\s*\w+)?\s*=\s*('([^']*)'|true|false|-?\d+(?:\.\d+)?)/g)]
    .map((x) => [x[1], x[3] ?? (x[2] === 'true' ? true : x[2] === 'false' ? false : Number(x[2]))]))
  for (const p of m.web.props) {
    if (found.has(p.name) && found.get(p.name) !== p.default) fail(m, `prop ${p.name}: the code's default is ${JSON.stringify(found.get(p.name))}, the manifest says ${JSON.stringify(p.default)}`)
    if (!found.has(p.name) && p.default !== undefined && !p.html) fail(m, `prop ${p.name}: the manifest's default ${JSON.stringify(p.default)} is not in the code`)
  }
  for (const key of found.keys()) if (!m.web.props.some((p) => p.name === key)) fail(m, `the code gives ${key} a default, but the manifest has no prop ${key}`)
}

// ---- generate ----
function jsx(el) {
  if (typeof el === 'string') return el
  const attrs = Object.entries(el.props ?? {}).map(([k, v]) =>
    typeof v === 'string' ? (v.includes('"') ? `${k}={${JSON.stringify(v)}}` : `${k}="${v}"`)
      : v === true ? k
        : typeof v === 'object' ? `${k}={${jsx(v)}}`
          : `${k}={${JSON.stringify(v)}}`)
  const open = [el.type, ...attrs].join(' ')
  const kids = el.children ?? []
  return kids.length ? `<${open}>${kids.map(jsx).join('')}</${el.type}>` : `<${open} />`
}

function figmaDescription(m) {
  const platform = { shared: 'Shared: web and iOS.', web: 'Web only.', ios: 'iOS only.' }[m.platforms]
  const d = m.figma.description
  const lines = [`${platform} ${m.summary}`, '', `**Use:** ${d.use}`, `**Not for:** ${d.notFor}`, `**Rules:** ${d.rules}`, `**Accessibility:** ${d.accessibility}`]
  if (m.platforms !== 'ios') lines.push(`**Web:** \`${jsx(m.examples[0].tree)}\``)
  if (m.platforms !== 'web') lines.push(`**iOS:** \`${m.ios.code}\`${m.ios.codeNote ? ` ${m.ios.codeNote}` : ''}`)
  lines.push(`**Docs:** docs/components.md#${m.anchor}`)
  return lines.join('\n')
}

function propertyValues(p) {
  if (p.type === 'VARIANT') return p.options.map((o) => (o === p.default && o !== 'Default' ? `${o} (default)` : o)).join(', ')
  if (p.type === 'BOOLEAN') return `boolean, default ${p.default ? 'on' : 'off'}`
  return { TEXT: 'text', INSTANCE_SWAP: 'instance swap', SLOT: 'slot' }[p.type]
}

function writeDocs(text) {
  for (const m of manifests) {
    const head = `\n## ${m.name}\n`
    const start = text.indexOf(head)
    if (start < 0) { fail(m, `${DOCS} has no "## ${m.name}" section`); continue }
    const next = text.indexOf('\n## ', start + head.length)
    let section = text.slice(start, next < 0 ? undefined : next)
    const replace = (heading, body, linePrefix) => {
      const re = new RegExp(`(\\n### ${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n)((?:${linePrefix}.*\\n)+)`)
      if (!re.test(section)) return fail(m, `${DOCS}, ${m.name}: no "### ${heading}" followed by a list or table`)
      section = section.replace(re, (_, h) => `${h}${body}\n`)
    }
    const list = (items) => items.map((i) => `- ${i}`).join('\n')
    replace('When to use', list(m.whenToUse), '- ')
    replace('Properties', ['| Property | Values | Notes |', '|---|---|---|',
      ...m.figma.properties.map((p) => `| ${p.name} | ${propertyValues(p)} | ${p.notes ?? ''} |`.replace(/\|  \|$/, '| |'))].join('\n'), '\\|')
    replace('Do', list(m.do), '- ')
    replace("Don't", list(m.dont), '- ')
    replace('Accessibility', list(m.accessibility), '- ')
    text = text.slice(0, start) + section + (next < 0 ? '' : text.slice(next))
  }
  return text
}

function typeOf(p) {
  if (p.type === 'enum') return p.values.map((v) => `'${v}'`).join(' | ')
  return { boolean: 'boolean', string: 'string', icon: 'string', node: 'NonNullable<ReactNode>' }[p.type]
}

function writeTsx() {
  const names = manifests.map((m) => m.web.component).sort()
  const used = new Set(names)
  const collect = (el) => {
    if (typeof el !== 'object') return
    if (!/^[a-z]/.test(el.type)) used.add(el.type)
    Object.values(el.props ?? {}).forEach(collect)
    ;(el.children ?? []).forEach(collect)
  }
  manifests.forEach((m) => m.examples.forEach((ex) => collect(ex.tree)))
  const out = [
    '// Generated by scripts/manifest.mjs from manifest/*.json. Do not edit: change the manifest (or the component) and',
    '// run `node scripts/manifest.mjs`. `npm run build` type-checks this file, so a manifest that no longer matches a',
    "// component's props fails the build: an added prop, an enum value, optional or required, or an example.",
    "import type { ComponentPropsWithRef, ReactNode } from 'react'",
    `import { ${[...used].sort().join(', ')} } from './components'`,
    `import type { ${names.map((n) => `${n}Props`).join(', ')} } from './components'`,
    '',
    'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false',
    'type Expect<T extends true> = T',
    'type Optional<P, K extends keyof P> = Pick<P, K> extends Required<Pick<P, K>> ? false : true',
  ]
  for (const m of manifests) {
    const P = `${m.web.component}Props`
    const html = m.web.element.map((e) => `keyof ComponentPropsWithRef<'${e}'>`).join(' | ')
    const own = m.web.props.filter((p) => !p.html)
    out.push('', `// ${m.name} (${m.file})`, `export type ${m.web.component}Manifest = [`)
    out.push(`  Expect<Equal<Exclude<keyof ${P}, ${html} | ${own.map((p) => `'${p.name}'`).join(' | ')}>, never>>,`)
    for (const p of own) {
      const t = typeOf(p)
      if (t) out.push(`  Expect<Equal<NonNullable<${P}['${p.name}']>, ${t}>>,`)
      else out.push(`  Expect<'${p.name}' extends keyof ${P} ? true : false>,`)
      out.push(`  Expect<Equal<Optional<${P}, '${p.name}'>, ${p.required ? 'false' : 'true'}>>,`)
    }
    for (const p of m.web.props.filter((x) => x.html)) out.push(`  Expect<'${p.name}' extends ${html} ? true : false>,`)
    out.push(']', `export const ${m.web.component[0].toLowerCase()}${m.web.component.slice(1)}Examples = {`)
    for (const ex of m.examples) out.push(`  ${JSON.stringify(ex.name)}: ${jsx(ex.tree)},`)
    out.push('}')
  }
  return `${out.join('\n')}\n`
}

const generatedDocs = writeDocs(docs)
const generatedTsx = writeTsx()
const mode = process.argv[2] ?? '--write'

if (mode === '--figma-script') {
  console.log(`const NODES = ${JSON.stringify(manifests.map((m) => m.figma.node))};
const out = {};
for (const id of NODES) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n) { out[id] = null; continue; }
  const owner = n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET');
  const defs = owner ? n.componentPropertyDefinitions : {};
  out[id] = { name: n.name, type: n.type, variants: n.type === 'COMPONENT_SET' ? n.children.length : null,
    descriptionMarkdown: n.descriptionMarkdown, links: n.documentationLinks.map((l) => l.uri),
    variantDescriptions: n.type === 'COMPONENT_SET' ? n.children.filter((c) => c.description).length : 0,
    properties: Object.entries(defs).map(([k, d]) => ({ name: k.replace(/#[^#]*$/, ''), type: d.type, default: d.defaultValue, options: d.variantOptions })) };
}
return out;`)
  process.exit(0)
}

if (mode === '--figma-apply') {
  const data = Object.fromEntries(manifests.map((m) => [m.figma.node, { md: figmaDescription(m), link: `${REPO}${DOCS}#${m.anchor}` }]))
  console.log(`const DATA = ${JSON.stringify(data)};
const done = [];
for (const [id, v] of Object.entries(DATA)) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || (n.type !== 'COMPONENT' && n.type !== 'COMPONENT_SET')) throw new Error(id + ' is not a component');
  n.descriptionMarkdown = v.md;
  n.documentationLinks = [{ uri: v.link }];
  if (n.type === 'COMPONENT_SET') for (const c of n.children) if (c.type === 'COMPONENT' && c.description) c.description = '';
  done.push(id);
}
return { mutatedNodeIds: done };`)
  process.exit(0)
}

if (mode === '--figma') {
  const file = process.argv[3]
  if (!file) { console.error('Usage: node scripts/manifest.mjs --figma manifest/.figma.json'); process.exit(2) }
  const figmaData = JSON.parse(readFileSync(file, 'utf8'))
  const norm = (s) => (s ?? '').replace(/\\([_*\\`[\]#])/g, '$1').replace(/\n{3,}/g, '\n\n').trim()
  for (const m of manifests) {
    const f = figmaData[m.figma.node]
    if (!f) { fail(m, `Figma has no node ${m.figma.node}`); continue }
    if (f.name !== m.name) fail(m, `Figma node ${m.figma.node} is "${f.name}", not "${m.name}"`)
    if (m.figma.variants && f.variants !== m.figma.variants) fail(m, `Figma has ${f.variants} variants, the manifest says ${m.figma.variants}`)
    if (norm(f.descriptionMarkdown) !== norm(figmaDescription(m))) fail(m, 'the Figma description differs from the manifest (run --figma-apply)')
    if (!f.links.includes(`${REPO}${DOCS}#${m.anchor}`)) fail(m, 'the Figma docs link is missing or wrong (run --figma-apply)')
    if (f.variantDescriptions) fail(m, `${f.variantDescriptions} variants have their own description; variants carry none`)
    const theirs = new Map(f.properties.map((p) => [p.name, p]))
    for (const p of m.figma.properties) {
      const t = theirs.get(p.name)
      if (!t) { fail(m, `Figma has no property "${p.name}"`); continue }
      if (t.type !== p.type) fail(m, `Figma property "${p.name}" is ${t.type}, the manifest says ${p.type}`)
      if (p.type === 'VARIANT' && JSON.stringify(t.options) !== JSON.stringify(p.options)) fail(m, `Figma property "${p.name}" has ${t.options.join(', ')}, the manifest ${p.options.join(', ')}`)
      if ((p.type === 'VARIANT' || p.type === 'BOOLEAN') && t.default !== p.default) fail(m, `Figma property "${p.name}" defaults to ${t.default}, the manifest to ${p.default}`)
    }
    for (const name of theirs.keys()) if (!m.figma.properties.some((p) => p.name === name)) fail(m, `Figma property "${name}" is not in the manifest`)
  }
} else if (mode === '--check') {
  if (generatedDocs !== docs) problems.push(`${DOCS} is out of date with the manifests: run node scripts/manifest.mjs`)
  let tsx = ''
  try { tsx = read(TSX) } catch { /* missing */ }
  if (generatedTsx !== tsx) problems.push(`${TSX} is out of date with the manifests: run node scripts/manifest.mjs`)
} else if (mode === '--write') {
  if (!problems.length) {
    writeFileSync(join(root, DOCS), generatedDocs)
    writeFileSync(join(root, TSX), generatedTsx)
  }
} else {
  console.error(`Unknown option ${mode}`)
  process.exit(2)
}

if (problems.length) {
  console.error(`manifest: ${problems.length} problem${problems.length === 1 ? '' : 's'}\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
const what = { '--write': `wrote ${DOCS} and ${TSX}`, '--check': `${DOCS} and ${TSX} are up to date`, '--figma': 'Figma matches' }[mode]
console.log(`manifest: ${manifests.length} components (${manifests.map((m) => m.name).join(', ')}); ${what}.`)
