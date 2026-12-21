import { loadDisplayFont } from './displayFonts'

export type ThemeBrand = 'default' | 'eva' | 'cedar' | 'mono'

let stopFollowing: (() => void) | undefined

/**
 * Applies a brand palette to the page and keeps it in step with the device's Light or Dark setting,
 * like `.dsTheme(_:)` on iOS, and loads the brand's fonts (text and headings). Call it once when the app starts.
 * Returns a function that stops following. To force one mode instead, set `data-theme` on `<html>` yourself and call
 * `loadDisplayFont(brand)`.
 */
export function applyTheme(brand: ThemeBrand = 'default'): () => void {
  stopFollowing?.()
  loadDisplayFont(brand)
  const dark = window.matchMedia('(prefers-color-scheme: dark)')
  const update = () => {
    const appearance = dark.matches ? 'dark' : 'light'
    document.documentElement.dataset.theme = brand === 'default' ? appearance : `${brand}-${appearance}`
  }
  update()
  dark.addEventListener('change', update)
  const stop = () => {
    dark.removeEventListener('change', update)
    if (stopFollowing === stop) stopFollowing = undefined
  }
  stopFollowing = stop
  return stop
}
