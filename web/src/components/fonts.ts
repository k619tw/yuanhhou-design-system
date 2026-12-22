// The web fonts of the design system, as addresses an app puts in <link> tags. Also published on its own as
// `@yuanhhou/ds/fonts` (no React), so a build script can read it, and as the ready-made `@yuanhhou/ds/fonts.css`.
import { displayFontHref } from './displayFonts'

export { displayFontHref }

/** The 36 Utility Icons (Figma page `Icons`), by Material Symbols name. iOS maps the same names to SF Symbols (`DSIcon`). */
export const dsIconNames = [
  'home', 'search', 'menu', 'close', 'settings', 'person', 'favorite', 'star', 'add', 'remove',
  'check', 'arrow_back', 'arrow_forward', 'chevron_left', 'chevron_right', 'expand_more', 'expand_less',
  'more_horiz', 'more_vert', 'delete', 'edit', 'share', 'info', 'warning', 'error', 'notifications',
  'mail', 'calendar_today', 'visibility', 'download', 'lock',
  'play_arrow', 'pause', 'replay', 'volume_off', 'volume_up',
] as const

/** The icons the components draw themselves (Accordion, Image Card link, Modal close, Video Player). Every icon font includes them. */
export const dsComponentIconNames = [
  'chevron_right', 'close', 'error', 'expand_more', 'pause', 'play_arrow', 'replay', 'volume_off', 'volume_up',
] as const

const GOOGLE_FONTS = 'https://fonts.googleapis.com/css2'

/** Figtree, the Default brand's text font (Regular 400 and Emphasized 600). EVA, Cedar and Mono load theirs with `loadDisplayFont`. */
export const textFontHref = `${GOOGLE_FONTS}?family=Figtree:wght@400;600&display=swap`

/**
 * Material Symbols Rounded cut to the icons you name, plus the ones the components draw. Leave `names` out for the
 * 36 Utility Icons (about 11 KB). The whole font is 1.4 MB, so name every icon the app shows: an icon missing from the
 * cut font shows nothing. `display=block` keeps an icon blank, not its name as text, while the font loads.
 */
export function iconFontHref(names: readonly string[] = dsIconNames): string {
  const icons = [...new Set([...names, ...dsComponentIconNames])].sort()
  // FILL and GRAD are fixed at 0 (Icon draws outlines only), which halves the font.
  return `${GOOGLE_FONTS}?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..24,400,0,0&icon_names=${icons.join(',')}&display=block`
}

/** The text font and the icon font, in that order: put each in a `<link rel="stylesheet">` in the page's `<head>`. */
export function fontHrefs(icons?: readonly string[]): string[] {
  return [textFontHref, iconFontHref(icons)]
}
