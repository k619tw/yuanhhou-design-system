// Read-only Figma Plugin API script: what apps get from the PUBLISHED Tokens library, in the shape of colors.json.
// export-figma.js reads the Tokens file itself, so it sees changes before they are published. This reads `02 Semantics`
// the way a file that uses the library does, so it shows what was last published.
// Run it with the Figma MCP `use_figma` tool on DS - Components (GLymoPHNnAmM4irCifF2Ei), save the returned JSON as
// tokens/.published.json (ignored by git), then run `node tokens/check-published.mjs`: it fails when colors.json and
// the published library disagree, which means the Tokens library was not published after the last change.
const order = ['Light', 'Dark', 'EVA Light', 'EVA Dark', 'Cedar Light', 'Cedar Dark', 'Mono Light', 'Mono Dark']
const library = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()
const find = (name) => {
  const c = library.find((x) => x.name === name && x.libraryName === 'DS - Design Tokens')
  if (!c) throw new Error(`The library collection ${name} (DS - Design Tokens) is not enabled in this file`)
  return c
}
const load = async (name) => Promise.all((await figma.teamLibrary.getVariablesInLibraryCollectionAsync(find(name).key)).map((v) => figma.variables.importVariableByKeyAsync(v.key)))
const semantics = await load('02 Semantics')
const primitives = await load('01 Primitives')
const byId = Object.fromEntries([...semantics, ...primitives].map((v) => [v.id, v]))
const semanticCollection = await figma.variables.getVariableCollectionByIdAsync(semantics[0].variableCollectionId)
const primitiveCollection = await figma.variables.getVariableCollectionByIdAsync(primitives[0].variableCollectionId)
const modes = order.map((name) => {
  const mode = semanticCollection.modes.find((m) => m.name === name)
  if (!mode) throw new Error(`Missing mode ${name}`)
  return mode
})
const hex2 = (x) => Math.round(x * 255).toString(16).padStart(2, '0').toUpperCase()
const hex = (c) => hex2(c.r) + hex2(c.g) + hex2(c.b) + (c.a < 1 ? hex2(c.a) : '')
// Same alias rules as export-figma.js: semantic -> semantic (same mode) or -> primitive (its only mode).
const follow = async (variable, modeId) => {
  let value = variable.valuesByMode[modeId]
  let alpha = 1
  for (;;) {
    if (value && value.type === 'VARIABLE_ALIAS') {
      const target = byId[value.id] ?? (await figma.variables.getVariableByIdAsync(value.id))
      const inSemantics = target.variableCollectionId === semanticCollection.id
      value = target.valuesByMode[inSemantics ? modeId : primitiveCollection.modes[0].modeId]
    } else if (value && value.color && value.opacity !== undefined) {
      alpha *= value.opacity / 100
      value = value.color
    } else break
  }
  return value && typeof value === 'object' && 'r' in value ? { ...value, a: (value.a ?? 1) * alpha } : value
}
const out = { modes: order, colors: {}, radii: {}, fonts: {} }
for (const v of semantics) {
  const group = v.resolvedType === 'COLOR' ? 'colors' : v.resolvedType === 'FLOAT' && v.name.startsWith('radius/') ? 'radii' : v.resolvedType === 'STRING' && v.name.startsWith('font/') ? 'fonts' : null
  if (!group) continue
  out[group][v.name] = {}
  for (const m of modes) {
    const value = await follow(v, m.modeId)
    out[group][v.name][m.name] = group === 'colors' ? hex(value) : value
  }
}
return JSON.stringify(out)
