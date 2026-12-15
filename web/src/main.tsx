import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { I18nProvider } from '@/i18n/I18nProvider'
// The package marks only CSS as a side effect, so a production build drops src/index.ts (and the token CSS it
// imports) when the demo uses only its re-exports. Import the styles directly, as an app imports style.css.
import './styles/global.css'
import { fontHrefs } from '@yuanhhou/ds'

// The demo shows the 31 Utility Icons, so it loads the default icon font. Apps put these links in their HTML.
for (const href of fontHrefs()) {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  document.head.append(link)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)
