#!/usr/bin/env node
/* Component manifests: one JSON file per component in manifest/, read by people, agents and tools.
 *
 * A component's guidance lived in four places that drifted apart: docs/components.md, the Figma doc frame, the Figma
 * description and the library guidelines. In December 2026 the descriptions still taught the library from before 0.5,
 * the Badge doc said `Show icon` was off when Figma has it on, and the Image Card doc called its `Image` slot `Media`.
 * A manifest holds what a tool needs to use a component (Figma properties, web props, iOS code, examples as element
 * trees) and the guidance (when to use, do, don't, accessibility). One manifest covers one section of
 * docs/components.md: its main Figma component and its `parts`, the other Figma components documented there (Checkbox
 * Group (Web), _Segment (Web), Toggle (iOS) and so on). This script writes from it:
 *   - in docs/components.md, the section's When to use, Do, Don't and Accessibility lists and its Properties tables;
 *   - web/src/manifest.check.tsx, which `npm run build` type-checks: every prop a component adds is in the manifest,
 *     each enum has exactly the manifest's values, optional and required match, and every example compiles;
 *   - the Figma descriptions (`--figma-apply`), in the shape every component uses.
 * It also checks the defaults against each component's source, and the examples' props and icon names.
 *
 * Usage, from the repo root:
 *   node scripts/manifest.mjs                 write docs/components.md and web/src/manifest.check.tsx
 *   node scripts/manifest.mjs --check         fail if either is out of date or a manifest is wrong (CI runs this)
 *   node scripts/manifest.mjs --figma-script [--hash]
 *                                             print a read-only use_figma script; save what it returns as
 *                                             manifest/.figma.json (ignored by git). With --hash it returns hashes of
 *                                             the descriptions and frame texts instead of the texts (small enough to
 *                                             copy by hand); --figma compares either
 *   node scripts/manifest.mjs --figma manifest/.figma.json
 *                                             fail if Figma's components, properties, variant counts, descriptions,
 *                                             docs links or documentation frames differ from the manifests
 *   node scripts/manifest.mjs --figma-apply   print a use_figma script that sets each description and docs link
 *   node scripts/manifest.mjs --figma-frames <Page>[,<Page>...]
 *                                             print a use_figma script that rewrites the When to use, Do, Don't,
 *                                             Accessibility and Properties sections of those pages'
 *                                             `Component documentation` frames (all pages if none are named) */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const DOCS = 'docs/components.md'
const TSX = 'web/src/manifest.check.tsx'
const REPO = 'https://github.com/k619tw/yuanhhou-design-system/blob/main/'
const read = (path) => readFileSync(join(root, path), 'utf8')
/** FNV-1a, 32 bit: the same function runs in the --figma-script reader, so long texts can be compared by hash. */
const hash = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0 } return x.toString(36) }
const normDescription = (s) => (s ?? '').replace(/\\([_*\\`[\]#~>])/g, '$1').replace(/\n{3,}/g, '\n\n').trim()

const manifests = readdirSync(join(root, 'manifest'))
  .filter((f) => f.endsWith('.json') && f !== 'schema.json' && !f.startsWith('.'))
  .sort()
  .map((f) => ({ file: `manifest/${f}`, ...JSON.parse(read(`manifest/${f}`)) }))

/** Every Figma component a manifest describes: the main one, then its parts. */
const unitsOf = (m) => [
  { m, where: '', name: m.figma.name ?? m.name, platforms: m.platforms, summary: m.summary, figma: m.figma, web: m.web, ios: m.ios, examples: m.examples ?? [], table: true },
  ...(m.parts ?? []).map((p, i) => ({ m, where: `parts[${i}] ${p.name}: `, name: p.name, platforms: p.platforms, summary: p.summary, figma: p.figma, web: p.web, ios: p.ios, examples: p.examples ?? [], table: p.docs === 'table' })),
]
const units = manifests.flatMap(unitsOf)
const webUnits = units.filter((u) => u.web)

const problems = []
const fail = (u, message) => problems.push(`${u.m?.file ?? u.file}: ${u.where ?? ''}${message}`)

// What exists.
const docs = read(DOCS)
const iconLine = docs.match(/### Icons \(v1, \d+\)\n(.+)\n/)
const icons = new Set([...(iconLine?.[1] ?? '').matchAll(/`([a-z_]+)`/g)].map((m) => m[1]))
const exportsList = new Set([...read('web/src/components/index.ts').matchAll(/^export \{ ([^}]+) \}/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim())))
const byComponent = new Map(webUnits.map((u) => [u.web.component, u]))

// The Utility Icon family: each icon's Swift case and SF Symbol, for its Figma description.
const swiftIcons = (() => {
  const swift = read('ios/YuanhhouDSKit/Sources/YuanhhouDSKit/Tokens/DSIcon.swift')
  const cases = new Map()
  for (const line of swift.match(/enum DSIcon[^{]*\{([\s\S]*?)public var id/)[1].split('\n')) {
    for (const c of line.replace(/^\s*case\s+/, '').split(',').map((s) => s.trim()).filter(Boolean)) {
      if (!/^\w/.test(c) || line.trim().startsWith('//')) continue
      const [name, raw] = c.split('=').map((s) => s.trim())
      cases.set(raw ? raw.replace(/"/g, '') : name, name)
    }
  }
  const symbols = new Map([...swift.matchAll(/case \.(\w+): "([^"]+)"/g)].map((x) => [x[1], x[2]]))
  return new Map([...cases].map(([material, name]) => [material, { name, symbol: symbols.get(name) }]))
})()

// ---- validate ----
const PROP_TYPES = new Set(['enum', 'boolean', 'string', 'number', 'icon', 'node', 'object', 'array', 'function'])
const FIGMA_TYPES = new Set(['VARIANT', 'TEXT', 'BOOLEAN', 'INSTANCE_SWAP', 'SLOT'])
const DESCRIPTION_KEYS = ['use', 'notFor', 'properties', 'states', 'rules', 'tokens', 'accessibility']
for (const m of manifests) {
  for (const key of ['name', 'anchor', 'platforms', 'summary', 'figma', 'whenToUse', 'do', 'dont', 'accessibility']) {
    if (m[key] === undefined) fail({ m }, `missing "${key}"`)
  }
  if (m.platforms !== 'ios' && !m.web) fail({ m }, 'missing "web" (only an iOS-only component has none)')
  if (m.platforms !== 'ios' && !m.examples?.length) fail({ m }, 'needs at least one example')
}
for (const u of units) {
  if (!['shared', 'web', 'ios'].includes(u.platforms)) fail(u, `platforms is "${u.platforms}"`)
  if (!u.figma.node && !u.figma.family) fail(u, 'needs figma.node (or figma.family)')
  if (!Object.keys(u.figma.description ?? {}).some((k) => DESCRIPTION_KEYS.includes(k))) fail(u, 'figma.description is empty')
  const figmaNames = new Set(u.figma.properties.map((p) => p.name))
  for (const p of u.figma.properties) {
    if (!FIGMA_TYPES.has(p.type)) fail(u, `Figma property ${p.name} has type ${p.type}`)
    if (p.type === 'VARIANT' && !p.options?.includes(p.default)) fail(u, `Figma property ${p.name}: default ${p.default} is not one of its options`)
    if (p.type === 'BOOLEAN' && typeof p.default !== 'boolean') fail(u, `Figma property ${p.name} needs a true or false default`)
  }
  if (u.platforms !== 'web' && !u.ios?.code) fail(u, 'needs ios.code')
  if (!u.web) continue
  if (!exportsList.has(u.web.component)) fail(u, `web.component ${u.web.component} is not exported from web/src/components/index.ts`)
  for (const p of u.web.props) {
    if (!PROP_TYPES.has(p.type)) fail(u, `prop ${p.name} has type ${p.type}`)
    if (p.type === 'enum' && !p.values?.length) fail(u, `enum prop ${p.name} has no values`)
    if (p.type === 'enum' && p.default !== undefined && !p.values.includes(p.default)) fail(u, `prop ${p.name}: default ${p.default} is not one of its values`)
    if (p.figma && !figmaNames.has(p.figma)) fail(u, `prop ${p.name} maps to Figma property "${p.figma}", which the manifest does not list`)
  }
  checkDefaults(u)
}
for (const u of units) for (const ex of u.examples) checkElement(u, ex.tree, `example "${ex.name}"`)

function checkElement(u, el, where) {
  if (typeof el === 'string') {
    if (/[<>{}]/.test(el)) fail(u, `${where}: text "${el}" holds < > { or }`)
    return
  }
  const isHtml = /^[a-z][a-z0-9]*$/.test(el.type) || el.type === 'Fragment'
  if (!isHtml && !exportsList.has(el.type)) fail(u, `${where}: ${el.type} is not an HTML element, a Fragment or a DS export`)
  const target = byComponent.get(el.type)
  const walkValue = (value, at) => {
    if (Array.isArray(value)) value.forEach((v, i) => walkValue(v, `${at}[${i}]`))
    else if (value && typeof value === 'object' && value.type) checkElement(u, value, at)
    else if (value && typeof value === 'object' && !('$event' in value)) Object.entries(value).forEach(([k, v]) => walkValue(v, `${at}.${k}`))
  }
  for (const [name, value] of Object.entries(el.props ?? {})) {
    walkValue(value, `${where}, ${el.type}.${name}`)
    if (!target) continue
    const prop = target.web.props.find((p) => p.name === name)
    // An attribute of the element it renders (onChange, defaultValue) is fine: the type check compiles every example.
    if (!prop) { if (!target.web.element.length) fail(u, `${where}: ${el.type} has no prop ${name} in its manifest`); continue }
    if (prop.type === 'enum' && !prop.values.includes(value)) fail(u, `${where}: ${el.type} ${name}="${value}" is not one of ${prop.values.join(', ')}`)
    if (prop.type === 'icon' && !icons.has(value)) fail(u, `${where}: icon "${value}" is not one of the ${icons.size} Utility Icons`)
  }
  for (const child of el.children ?? []) checkElement(u, child, where)
}

/** Defaults in the component's parameter list (`variant = 'primary'`, `titleAs: Title = 'h3'`) against the manifest. */
function checkDefaults(u) {
  const name = u.web.component
  let source
  try { source = read(`web/src/components/${name}/${name}.tsx`) } catch { return fail(u, `web/src/components/${name}/${name}.tsx not found`) }
  const start = source.search(new RegExp(`export function ${name}(<[^>]*>)?\\(`))
  const end = source.indexOf('}:', start)
  if (start < 0 || end < 0) return fail(u, `could not find the parameter list of ${name}`)
  const params = source.slice(start, end)
  const found = new Map([...params.matchAll(/(\w+)(?:\s*:\s*\w+)?\s*=\s*('([^']*)'|true|false|-?\d+(?:\.\d+)?)/g)]
    .map((x) => [x[1], x[3] ?? (x[2] === 'true' ? true : x[2] === 'false' ? false : Number(x[2]))]))
  for (const p of u.web.props) {
    if (found.has(p.name) && found.get(p.name) !== p.default) fail(u, `prop ${p.name}: the code's default is ${JSON.stringify(found.get(p.name))}, the manifest says ${JSON.stringify(p.default)}`)
    if (!found.has(p.name) && p.default !== undefined && !p.html) fail(u, `prop ${p.name}: the manifest's default ${JSON.stringify(p.default)} is not in the code`)
  }
  for (const key of found.keys()) if (!u.web.props.some((p) => p.name === key)) fail(u, `the code gives ${key} a default, but the manifest has no prop ${key}`)
}

// ---- generate ----
/** A prop value as code. In the docs (`shown`), an event handler reads `...`; in the type check it is `() => {}`. */
function value(v, shown) {
  if (Array.isArray(v)) return `[${v.map((x) => value(x, shown)).join(', ')}]`
  if (v && typeof v === 'object' && '$event' in v) return shown ? '...' : '() => {}'
  if (v && typeof v === 'object' && v.type) return jsx(v, shown)
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${value(x, shown)}`).join(', ')} }`
  return typeof v === 'string' ? `'${v.replace(/'/g, "\\'")}'` : JSON.stringify(v)
}

function jsx(el, shown = false) {
  if (typeof el === 'string') return el
  const attrs = Object.entries(el.props ?? {}).map(([k, v]) =>
    typeof v === 'string' ? (v.includes('"') ? `${k}={${JSON.stringify(v)}}` : `${k}="${v}"`)
      : v === true ? k
        : `${k}={${value(v, shown)}}`)
  const kids = el.children ?? []
  if (el.type === 'Fragment') return `<>${kids.map((k) => jsx(k, shown)).join('')}</>`
  const open = [el.type, ...attrs].join(' ')
  return kids.length ? `<${open}>${kids.map((k) => jsx(k, shown)).join('')}</${el.type}>` : `<${open} />`
}

const DESCRIPTION_LABELS = { use: 'Use', notFor: 'Not for', properties: 'Properties', states: 'States', rules: 'Rules', tokens: 'Tokens', accessibility: 'Accessibility' }
const PLATFORM = { shared: 'Shared: web and iOS.', web: 'Web only.', ios: 'iOS only.' }

/** The description shown in Figma's panel and read by Figma's agent. `icon` fills in one Utility Icon of a family; `true` keeps the placeholders. */
function figmaDescription(u, icon) {
  const d = u.figma.description
  const fill = (s) => (typeof icon === 'string' ? s.replaceAll('{icon}', icon).replaceAll('{case}', swiftIcons.get(icon)?.name).replaceAll('{symbol}', swiftIcons.get(icon)?.symbol) : s)
  const note = (n) => (!n ? '' : /^[,.;:]/.test(n) ? fill(n) : ` ${fill(n)}`)
  const family = u.figma.family
  const lines = [fill(`${PLATFORM[u.platforms]} ${icon && family.summary ? family.summary : u.summary}`), '']
  for (const key of DESCRIPTION_KEYS) if (d[key]) lines.push(`**${DESCRIPTION_LABELS[key]}:** ${fill(d[key])}`)
  if (u.platforms !== 'ios') {
    if (icon) lines.push(`**Web:** \`${fill(family.web)}\`${note(family.webNote)}`)
    else if (u.examples[0]) lines.push(`**Web:** \`${jsx(u.examples[0].tree, true)}\`${note(u.web?.codeNote)}`)
  }
  if (u.platforms !== 'web') {
    if (icon) lines.push(`**iOS:** \`${fill(family.ios)}\`${note(family.iosNote)}`)
    else lines.push(`**iOS:** \`${u.ios.code}\`${note(u.ios.codeNote)}`)
  }
  lines.push(`**Docs:** docs/components.md#${u.m.anchor}`)
  return lines.join('\n')
}

function propertyValues(p) {
  if (p.type === 'VARIANT') return p.options.map((o) => (o === p.default && o !== 'Default' ? `${o} (default)` : o)).join(', ')
  if (p.type === 'BOOLEAN') return `boolean, default ${p.default ? 'on' : 'off'}`
  return { TEXT: 'text', INSTANCE_SWAP: 'instance swap', SLOT: 'slot' }[p.type]
}

const tableRows = (props) => props.map((p) => [p.name, propertyValues(p), p.notes ?? ''])
const unitNames = (u) => [u.name, ...(u.figma.same ?? []).map((s) => s.name)]

/** The Properties block of a section: the main table and note, then a table for each part documented there. */
function propertiesBlock(m) {
  const table = (rows) => ['| Property | Values | Notes |', '|---|---|---|', ...rows.map((r) => `| ${r.join(' | ')} |`.replace(/\|  \|$/, '| |'))].join('\n')
  const out = []
  for (const u of unitsOf(m).filter((x) => x.table)) {
    if (u.where) out.push(`${unitNames(u).map((n) => `\`${n}\``).join(' and ')}:`)
    out.push(table(tableRows(u.figma.properties)))
    if (u.figma.propertiesNote) out.push(u.figma.propertiesNote)
  }
  return `${out.join('\n\n')}\n`
}

function writeDocs(text) {
  for (const m of manifests) {
    const head = `\n## ${m.name}\n`
    const start = text.indexOf(head)
    if (start < 0) { fail({ m }, `${DOCS} has no "## ${m.name}" section`); continue }
    const next = text.indexOf('\n## ', start + head.length)
    let section = text.slice(start, next < 0 ? undefined : next)
    const replace = (heading, body, linePrefix) => {
      const re = new RegExp(`(\\n### ${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n)((?:${linePrefix}.*\\n)+)`)
      if (!re.test(section)) return fail({ m }, `${DOCS}, ${m.name}: no "### ${heading}" followed by a list`)
      section = section.replace(re, (_, h) => `${h}${body}\n`)
    }
    const list = (items) => items.map((i) => `- ${i}`).join('\n')
    replace('When to use', list(m.whenToUse), '- ')
    const props = /(\n### Properties\n)([\s\S]*?)(?=\n### |$)/
    if (!props.test(section)) fail({ m }, `${DOCS}, ${m.name}: no "### Properties"`)
    else section = section.replace(props, (_, h) => `${h}${propertiesBlock(m)}`)
    replace('Do', list(m.do), '- ')
    replace("Don't", list(m.dont), '- ')
    replace('Accessibility', list(m.accessibility), '- ')
    text = text.slice(0, start) + section + (next < 0 ? '' : text.slice(next))
  }
  return text
}

function typeOf(p) {
  if (p.type === 'enum') return p.values.map((v) => `'${v}'`).join(' | ')
  return { boolean: 'boolean', string: 'string', number: 'number', icon: 'string', node: 'NonNullable<ReactNode>' }[p.type]
}

function writeTsx() {
  const names = webUnits.map((u) => u.web.component).sort()
  const used = new Set()
  const collect = (v) => {
    if (Array.isArray(v)) return v.forEach(collect)
    if (!v || typeof v !== 'object') return
    if (v.type && !/^[a-z]/.test(v.type) && v.type !== 'Fragment') used.add(v.type)
    Object.values(v.props ?? (v.type ? {} : v)).forEach(collect)
    ;(v.children ?? []).forEach(collect)
  }
  units.forEach((u) => u.examples.forEach((ex) => collect(ex.tree)))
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
  for (const u of [...webUnits].sort((a, b) => a.web.component.localeCompare(b.web.component))) {
    const C = u.web.component
    const P = `${C}Props`
    const html = u.web.element.length ? u.web.element.map((e) => `keyof ComponentPropsWithRef<'${e}'>`).join(' | ') : 'never'
    const own = u.web.props.filter((p) => !p.html)
    out.push('', `// ${u.name} (${u.m.file})`, `export type ${C}Manifest = [`)
    out.push(`  Expect<Equal<Exclude<keyof ${P}, ${[html, ...own.map((p) => `'${p.name}'`)].join(' | ')}>, never>>,`)
    for (const p of own) {
      const t = typeOf(p)
      if (t) out.push(`  Expect<Equal<NonNullable<${P}['${p.name}']>, ${t}>>,`)
      else out.push(`  Expect<'${p.name}' extends keyof ${P} ? true : false>,`)
      out.push(`  Expect<Equal<Optional<${P}, '${p.name}'>, ${p.required ? 'false' : 'true'}>>,`)
    }
    for (const p of u.web.props.filter((x) => x.html)) {
      out.push(`  Expect<'${p.name}' extends ${html} ? true : false>,`)
      if (p.required) out.push(`  Expect<Equal<Optional<${P}, '${p.name}'>, false>>,`)
    }
    out.push(']')
    if (u.examples.length) {
      out.push(`export const ${C[0].toLowerCase()}${C.slice(1)}Examples = {`)
      for (const ex of u.examples) out.push(`  ${JSON.stringify(ex.name)}: ${jsx(ex.tree)},`)
      out.push('}')
    }
  }
  return `${out.join('\n')}\n`
}

/** What a use_figma script needs to find each unit in DS - Components. */
const figmaTargets = units.map((u) => ({ key: `${u.m.file} ${u.name}`, node: u.figma.node, same: (u.figma.same ?? []).map((s) => s.node), family: u.figma.family?.prefix, page: u.figma.page ?? u.m.figma.page }))

const generatedDocs = writeDocs(docs)
const generatedTsx = writeTsx()
const mode = process.argv[2] ?? '--write'

if (mode === '--figma-script') {
  const hashed = process.argv.includes('--hash')
  console.log(`const HASH = ${hashed};
const hash = ${hash.toString()};
const normDescription = ${normDescription.toString()};
const TARGETS = ${JSON.stringify(figmaTargets)};
const FRAMES = ${JSON.stringify([...new Set(manifests.map((m) => m.figma.page))])};
const read = (n) => {
  const owner = n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET');
  const defs = owner ? n.componentPropertyDefinitions : {};
  return { name: n.name, type: n.type, variants: n.type === 'COMPONENT_SET' ? n.children.length : null,
    descriptionMarkdown: HASH ? { hash: hash(normDescription(n.descriptionMarkdown)) } : n.descriptionMarkdown, links: n.documentationLinks.map((l) => l.uri),
    variantDescriptions: n.type === 'COMPONENT_SET' ? n.children.filter((c) => c.description).length : 0,
    properties: Object.entries(defs).map(([k, d]) => ({ name: k.replace(/#[^#]*$/, ''), type: d.type, default: d.defaultValue, options: d.variantOptions })) };
};
const pages = Object.fromEntries(figma.root.children.map((p) => [p.name, p]));
const out = { nodes: {}, families: {}, frames: {} };
for (const t of TARGETS) {
  for (const id of [t.node, ...t.same].filter(Boolean)) {
    const n = await figma.getNodeByIdAsync(id);
    out.nodes[id] = n ? read(n) : null;
  }
  if (t.family) {
    const page = pages[t.page];
    await page.loadAsync();
    out.families[t.family] = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
      .filter((n) => n.name.startsWith(t.family) && (n.type === 'COMPONENT_SET' || n.parent.type !== 'COMPONENT_SET'))
      .map((n) => ({ id: n.id, ...read(n) }));
  }
}
// A doc frame section is a frame whose first child is its title. Items are text bullets ("•  text") or rows (marker
// and text); a table is a frame of rows of cells (text, or a frame holding the text).
const MARK = /^[•✓✕]\\s+/;
const sectionOf = (doc, title) => doc.findOne((n) => n.type === 'FRAME' && n.children.length > 0 && n.children[0].type === 'TEXT' && n.children[0].characters === title);
const lastText = (n) => { const ts = n.findAllWithCriteria({ types: ['TEXT'] }); return ts.length ? ts[ts.length - 1].characters : ''; };
const items = (s) => s ? s.children.slice(1).map((c) => c.type === 'TEXT' ? c.characters.replace(MARK, '') : lastText(c)) : null;
const cell = (c) => (c.type === 'TEXT' ? c.characters : lastText(c)).trim();
for (const name of FRAMES) {
  const page = pages[name];
  if (!page) { out.frames[name] = null; continue; }
  await page.loadAsync();
  const doc = page.findOne((n) => n.type === 'FRAME' && n.name === 'Component documentation');
  if (!doc) { out.frames[name] = null; continue; }
  const props = sectionOf(doc, 'Properties');
  const h = (v) => (HASH && v ? { hash: hash(JSON.stringify(v)) } : v);
  out.frames[name] = { id: doc.id,
    whenToUse: h(items(sectionOf(doc, 'When to use'))), do: h(items(sectionOf(doc, 'Do'))), dont: h(items(sectionOf(doc, "Don't"))), accessibility: h(items(sectionOf(doc, 'Accessibility'))),
    properties: h(props ? props.children.slice(1).map((c) => c.type === 'TEXT' ? c.characters
      : c.children.map((row) => 'children' in row ? row.children.map(cell) : [row.characters])) : null) };
}
return out;`)
  process.exit(0)
}

/** Text as a Figma frame shows it: no Markdown code, links or emphasis. */
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\\([_*])/g, '$1')

/** The tables a Component documentation frame shows: the same as the docs, with "–" for an empty note. */
function frameTables(m) {
  return unitsOf(m).filter((u) => u.table).map((u) => ({
    label: u.where ? `${unitNames(u).join(' and ')}:` : null,
    rows: [['Property', 'Values', 'Notes'], ...tableRows(u.figma.properties).map((r) => r.map(plain))],
    note: u.figma.propertiesNote ? plain(u.figma.propertiesNote) : null,
  }))
}

/** What a Component documentation frame shows from a manifest, as plain text. */
const frameData = (m) => ({ whenToUse: m.whenToUse.map(plain), do: m.do.map(plain), dont: m.dont.map(plain), accessibility: m.accessibility.map(plain), properties: frameTables(m) })

if (mode === '--figma-apply') {
  // Kept small: use_figma takes at most 50,000 characters. Identical descriptions are sent once, and a family sends one
  // template plus each icon's Swift case and SF Symbol.
  const texts = []
  const at = (md) => (texts.includes(md) ? texts.indexOf(md) : texts.push(md) - 1)
  const nodes = {}
  for (const u of units) {
    for (const id of [u.figma.node, ...(u.figma.same ?? []).map((s) => s.node)].filter(Boolean)) nodes[id] = [at(figmaDescription(u)), u.m.anchor]
  }
  const families = Object.fromEntries(units.filter((u) => u.figma.family).map((u) => [u.figma.family.prefix, {
    page: u.figma.page ?? u.m.figma.page,
    md: figmaDescription(u, true),
    icons: Object.fromEntries([...icons].map((icon) => [icon, [swiftIcons.get(icon)?.name, swiftIcons.get(icon)?.symbol]])),
    anchor: u.m.anchor,
  }]))
  console.log(`const TEXTS = ${JSON.stringify(texts)};
const NODES = ${JSON.stringify(nodes)};
const FAMILIES = ${JSON.stringify(families)};
const DOCS = ${JSON.stringify(REPO + DOCS + '#')};
const done = [];
const set = (n, md, anchor) => {
  if (!n || (n.type !== 'COMPONENT' && n.type !== 'COMPONENT_SET')) throw new Error((n && n.id) + ' is not a component');
  n.descriptionMarkdown = md;
  n.documentationLinks = [{ uri: DOCS + anchor }];
  if (n.type === 'COMPONENT_SET') for (const c of n.children) if (c.type === 'COMPONENT' && c.description) c.description = '';
  done.push(n.id);
};
for (const [id, [t, anchor]] of Object.entries(NODES)) set(await figma.getNodeByIdAsync(id), TEXTS[t], anchor);
const pages = Object.fromEntries(figma.root.children.map((p) => [p.name, p]));
for (const [prefix, f] of Object.entries(FAMILIES)) {
  const page = pages[f.page];
  await page.loadAsync();
  for (const n of page.findAllWithCriteria({ types: ['COMPONENT_SET'] }).filter((x) => x.name.startsWith(prefix))) {
    const icon = n.name.slice(prefix.length);
    if (!f.icons[icon]) throw new Error(n.name + ' is not one of the documented icons');
    const [name, symbol] = f.icons[icon];
    set(n, f.md.replaceAll('{icon}', icon).replaceAll('{case}', name).replaceAll('{symbol}', symbol), f.anchor);
  }
}
return { mutatedNodeIds: done };`)
  process.exit(0)
}

if (mode === '--figma-frames') {
  const all = [...new Set(manifests.map((m) => m.figma.page))]
  const wanted = process.argv[3] ? process.argv[3].split(',') : all
  for (const p of wanted) if (!all.includes(p)) { console.error(`No manifest documents the Figma page "${p}". Pages: ${all.join(', ')}`); process.exit(2) }
  const data = Object.fromEntries(manifests.filter((m) => wanted.includes(m.figma.page)).map((m) => [m.figma.page, frameData(m)]))
  console.log(`// Rewrites the guidance lists and the Properties section of Component documentation frames from the manifests.
// Each list keeps its first item as the template; each table keeps its first two rows (header and body). A page with
// no table in Properties borrows the one on TABLE_FROM. Pages are loaded, never switched to.
const DATA = ${JSON.stringify(data)};
const TABLE_FROM = 'Toggle';
const MARK = /^([•✓✕]\\s+)/;
const sectionOf = (doc, title) => doc.findOne((n) => n.type === 'FRAME' && n.children.length > 0 && n.children[0].type === 'TEXT' && n.children[0].characters === title);
const textsIn = (n) => (n.type === 'TEXT' ? [n] : n.findAllWithCriteria({ types: ['TEXT'] }));
const lastText = (n) => { const ts = textsIn(n); return ts[ts.length - 1]; };
const pages = Object.fromEntries(figma.root.children.map((p) => [p.name, p]));
const docOf = async (name) => { await pages[name].loadAsync(); return pages[name].findOne((n) => n.type === 'FRAME' && n.name === 'Component documentation'); };
const fonts = async (nodes) => {
  const set = new Set();
  for (const n of nodes) for (const t of textsIn(n)) for (const s of t.getStyledTextSegments(['fontName'])) set.add(JSON.stringify(s.fontName));
  await Promise.all([...set].map((f) => figma.loadFontAsync(JSON.parse(f))));
};
const setItem = (item, text) => {
  if (item.type === 'TEXT') { const m = item.characters.match(MARK); item.characters = (m ? m[1] : '') + text; }
  else lastText(item).characters = text;
};
const writeList = (section, list) => {
  const [template, ...rest] = section.children.slice(1);
  for (const r of rest) r.remove();
  list.forEach((text, i) => { const it = i === 0 ? template : template.clone(); if (i > 0) section.appendChild(it); setItem(it, text); });
  if (!list.length) template.remove();
};
const fillTable = (table, rows) => {
  const [h, b] = table.children;
  for (const r of table.children.slice(2)) r.remove();
  rows.forEach((cells, i) => {
    const row = i === 0 ? h : i === 1 ? b : b.clone();
    if (i > 1) table.appendChild(row);
    cells.forEach((c, j) => { const cell = row.children[j]; (cell.type === 'TEXT' ? cell : lastText(cell)).characters = c || ' '; });
  });
  if (rows.length === 1) b.remove();
};
const borrowed = (await docOf(TABLE_FROM));
const borrowedTable = sectionOf(borrowed, 'Properties').children.find((c) => c.type === 'FRAME');
const result = {};
for (const [name, d] of Object.entries(DATA)) {
  const page = pages[name];
  const doc = await docOf(name);
  const lists = [['When to use', d.whenToUse], ['Do', d.do], ["Don't", d.dont], ['Accessibility', d.accessibility]].map(([t, l]) => [sectionOf(doc, t), l, t]);
  const props = sectionOf(doc, 'Properties');
  const missing = [...lists.filter(([s]) => !s).map(([, , t]) => t), ...(props ? [] : ['Properties'])];
  if (missing.length) throw new Error(name + ' has no ' + missing.join(', ') + ' section');
  const whenItem = lists[0][0].children[1];
  const tableTpl = props.children.find((c) => c.type === 'FRAME' && c.children.length > 1 && 'children' in c.children[0] && c.children[0].children.length >= 3) || borrowedTable;
  const paraTpl = props.children.find((c, i) => i > 0 && c.type === 'TEXT' && !c.characters.endsWith(':')) || doc.findOne((n) => n.type === 'TEXT' && n.name === 'Paragraph') || (whenItem.type === 'TEXT' ? whenItem : lastText(whenItem));
  await fonts([...lists.map(([s]) => s), props, tableTpl, paraTpl]);
  for (const [s, l] of lists) writeList(s, l);
  // Do and Don't sit side by side at a fixed height: let each hug its new list, then give both the taller height, so nothing is clipped.
  const [doBox, dontBox] = [lists[1][0], lists[2][0]];
  if (doBox.parent === dontBox.parent && doBox.parent.layoutMode === 'HORIZONTAL') {
    for (const b of [doBox, dontBox]) b.layoutSizingVertical = 'HUG';
    const h = Math.max(doBox.height, dontBox.height);
    for (const b of [doBox, dontBox]) { b.resize(b.width, h); b.layoutSizingHorizontal = 'FILL'; b.layoutSizingVertical = 'FIXED'; }
  }
  const hold = figma.createFrame();
  page.appendChild(hold);
  const tTpl = tableTpl.clone(); hold.appendChild(tTpl);
  const pTpl = paraTpl.clone(); hold.appendChild(pTpl);
  for (const c of props.children.slice(1)) c.remove();
  // A part's label ("Checkbox Group (Web):") takes the style of the table's header cells, so it reads as a heading.
  const hCell = tTpl.children[0].children[0];
  const lTpl = (hCell.type === 'TEXT' ? hCell : lastText(hCell)).clone(); hold.appendChild(lTpl);
  const addText = (text, tpl = pTpl) => { const p = tpl.clone(); props.appendChild(p); p.characters = text; p.layoutSizingHorizontal = 'FILL'; p.textAutoResize = 'HEIGHT'; };
  for (const t of d.properties) {
    if (t.label) addText(t.label, lTpl);
    const table = tTpl.clone(); props.appendChild(table); table.layoutSizingHorizontal = 'FILL';
    fillTable(table, t.rows);
    if (t.note) addText(t.note);
  }
  hold.remove();
  result[name] = { doc: doc.id, properties: props.id, children: props.children.length, height: Math.round(doc.height) };
}
return result;`)
  process.exit(0)
}

if (mode === '--figma') {
  const file = process.argv[3]
  if (!file) { console.error('Usage: node scripts/manifest.mjs --figma manifest/.figma.json'); process.exit(2) }
  const figmaData = JSON.parse(readFileSync(file, 'utf8'))
  // The reader returns texts, or { hash } of them with --hash.
  const sameDescription = (theirs, ours) => (theirs?.hash ? theirs.hash === hash(normDescription(ours)) : normDescription(theirs) === normDescription(ours))
  const sameJson = (theirs, ours) => (theirs?.hash ? theirs.hash === hash(JSON.stringify(ours)) : JSON.stringify(theirs) === JSON.stringify(ours))
  const compareProperties = (u, f, label) => {
    const theirs = new Map(f.properties.map((p) => [p.name, p]))
    for (const p of u.figma.properties) {
      const t = theirs.get(p.name)
      if (!t) { fail(u, `${label} has no property "${p.name}"`); continue }
      if (t.type !== p.type) fail(u, `${label} property "${p.name}" is ${t.type}, the manifest says ${p.type}`)
      if (p.type === 'VARIANT' && JSON.stringify(t.options) !== JSON.stringify(p.options)) fail(u, `${label} property "${p.name}" has ${t.options.join(', ')}, the manifest ${p.options.join(', ')}`)
      if ((p.type === 'VARIANT' || p.type === 'BOOLEAN') && t.default !== p.default) fail(u, `${label} property "${p.name}" defaults to ${t.default}, the manifest to ${p.default}`)
    }
    for (const name of theirs.keys()) if (!u.figma.properties.some((p) => p.name === name)) fail(u, `${label} property "${name}" is not in the manifest`)
  }
  const link = (u) => `${REPO}${DOCS}#${u.m.anchor}`
  for (const u of units) {
    const nodes = [[u.figma.node, u.name], ...(u.figma.same ?? []).map((s) => [s.node, s.name])].filter(([id]) => id)
    for (const [id, name] of nodes) {
      const f = figmaData.nodes?.[id]
      if (!f) { fail(u, `Figma has no node ${id}`); continue }
      if (f.name !== name) fail(u, `Figma node ${id} is "${f.name}", not "${name}"`)
      if (u.figma.variants && f.variants !== u.figma.variants) fail(u, `${name} has ${f.variants} variants in Figma, the manifest says ${u.figma.variants}`)
      if (!sameDescription(f.descriptionMarkdown, figmaDescription(u))) fail(u, `the Figma description of ${name} differs from the manifest (run --figma-apply)`)
      if (!f.links.includes(link(u))) fail(u, `the Figma docs link of ${name} is missing or wrong (run --figma-apply)`)
      if (f.variantDescriptions) fail(u, `${f.variantDescriptions} variants of ${name} have their own description; variants carry none`)
      compareProperties(u, f, name)
    }
    if (u.figma.family) {
      const members = figmaData.families?.[u.figma.family.prefix] ?? []
      const names = new Set(members.map((f) => f.name.slice(u.figma.family.prefix.length)))
      for (const icon of icons) if (!names.has(icon)) fail(u, `Figma has no ${u.figma.family.prefix}${icon}`)
      for (const f of members) {
        const icon = f.name.slice(u.figma.family.prefix.length)
        if (!icons.has(icon)) { fail(u, `Figma has ${f.name}, which ${DOCS} does not list`); continue }
        if (u.figma.variants && f.variants !== u.figma.variants) fail(u, `${f.name} has ${f.variants} variants in Figma, the manifest says ${u.figma.variants}`)
        if (!sameDescription(f.descriptionMarkdown, figmaDescription(u, icon))) fail(u, `the Figma description of ${f.name} differs from the manifest (run --figma-apply)`)
        if (!f.links.includes(link(u))) fail(u, `the Figma docs link of ${f.name} is missing or wrong (run --figma-apply)`)
        compareProperties(u, f, f.name)
      }
    }
  }
  // The Component documentation frames: guidance word for word (without Markdown), and the Properties tables.
  for (const m of manifests) {
    const frame = figmaData.frames?.[m.figma.page]
    if (!frame) { fail({ m }, `the ${m.figma.page} page has no Component documentation frame`); continue }
    const ours = frameData(m)
    for (const [key, heading] of [['whenToUse', 'When to use'], ['do', 'Do'], ['dont', "Don't"], ['accessibility', 'Accessibility']]) {
      const theirs = frame[key]
      if (!theirs) { fail({ m }, `the frame has no ${heading} section`); continue }
      if (!sameJson(theirs, ours[key])) {
        const diff = theirs.hash ? null : ours[key].find((t, i) => t !== theirs[i]) ?? theirs.find((t, i) => t !== ours[key][i])
        fail({ m }, `the frame's ${heading} differs from the manifest (run --figma-frames)${diff ? `, first at: "${diff}"` : ''}`)
      }
    }
    const expected = ours.properties.flatMap((t) => [...(t.label ? [t.label] : []), t.rows, ...(t.note ? [t.note] : [])])
    if (!sameJson(frame.properties, expected)) fail({ m }, 'the frame\'s Properties differ from the manifest (run --figma-frames)')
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
console.log(`manifest: ${manifests.length} components, ${units.length} Figma components; ${what}.`)
