import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Library build of the design system (`npm run build:lib`): ES modules and one stylesheet in lib/.
// `index` is the package (components and helpers); `fonts` is the font addresses alone, with no React, for build
// scripts (`@yuanhhou/ds/fonts`). React stays a peer dependency. Types are emitted separately by
// `tsc -p tsconfig.lib.json`, and `scripts/fonts-css.mjs` writes lib/fonts.css from lib/fonts.js.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'lib',
    emptyOutDir: false,
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        fonts: fileURLToPath(new URL('./src/components/fonts.ts', import.meta.url)),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
      cssFileName: 'style',
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      // Code both entries share gets a stable name, not a hash.
      output: { chunkFileNames: 'chunks/[name].js' },
    },
  },
})
