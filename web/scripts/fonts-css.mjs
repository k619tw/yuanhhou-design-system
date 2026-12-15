// Writes lib/fonts.css (the package's `@yuanhhou/ds/fonts.css`) from the built lib/fonts.js, so the CSS and the
// helpers can never disagree: the text font and the 31 Utility Icons, as @imports. Run by `npm run build:lib`.
import { writeFileSync } from 'node:fs'

const { fontHrefs } = await import(new URL('../lib/fonts.js', import.meta.url))
const css = `/* @yuanhhou/ds/fonts.css: Figtree and the 31 Utility Icons from Google Fonts. Faster: put fontHrefs() from
   '@yuanhhou/ds/fonts' in <link> tags in your HTML instead, and add the icons your app shows to the icon font. */
${fontHrefs().map((href) => `@import url('${href}');`).join('\n')}
`
writeFileSync(new URL('../lib/fonts.css', import.meta.url), css)
