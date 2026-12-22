# Changelog

Every release of the yuanhhou design system: the web package `@yuanhhou/ds`, the Swift package `YuanhhouDSKit` and the Figma libraries share one version number. Written by the `/release` skill; the same notes are on the `Release Note` page of the Figma file DS - Components.

Versions follow [semantic versioning](https://semver.org): a breaking change (a removed or renamed component, property, token or API) is a major release, or a minor one while the version is 0.x; a new component, token or feature is a minor release; fixes and doc-only changes are a patch.

## 2.3.0 · 2026-12-22

Video Player joins on web: a film with named chapters, for showing how something works in steps. iOS keeps Apple's own player.

### Added
- Web: `VideoPlayer`, a film with Play, optional sound, and a line for each chapter that fills as it plays and jumps when pressed. It downloads only when it is near the screen, plays by itself only without sound, and never with reduced motion. Give it a `src`, an `alt` that describes the whole film, its `chapters` and its `labels`; with more than one film on a page, give each a `name`.
- Web: a film with no background (`transparent`) stands on the colour of its section, and `onColor` gives the controls that section's text colour. In a browser without WebGL the film shows on black.
- iOS: use `VideoPlayer` from AVKit. The app's iOS System catalog and the iOS docs show it with the theme's corners.
- All: five icons, `play_arrow`, `pause`, `replay`, `volume_off` and `volume_up`. On iOS they are `DSIcon.playArrow`, `.pause`, `.replay`, `.volumeOff` and `.volumeUp`. If you switch over `DSIcon`, add the new cases.
- Figma: a Video Player page with `Video Player (Web)` in every state, its private part `_Video Chapter (Web)`, and the five icons.

## 2.2.0 · 2026-12-22

Coloured sections get their own parts: bold accent colours, Display headings, and Link and Description List that take the section's colour.

### Added
- All: a bold accent pair for coloured sections, `background/accent/<hue>/bold` with `foreground/accent/<hue>/on-bold` for text and icons on it, in ten hues. Every pair is 8.27:1 or more in every theme.
- Web: Display 1 to 3 for page openings, larger than Large Title: the classes `.text-display-1` to `.text-display-3`, or the `--typography-display-*` variables. They scale with the window.
- Web: `onColor` on `Link` and `DescriptionList` makes them take the colour of the section they stand in. `Link` also comes in `size="title-3"`, and `DescriptionList` in `layout="side-by-side"`.
- iOS: `.dsLink(_:onColor:)` with the new size `.title3`, and `.dsStacked(onColor:)` for Labeled Content. The section colours are `DSColor.backgroundAccent<Hue>Bold` and `DSColor.foregroundAccent<Hue>OnBold`.
- Figma: the `03 Section` collection in the Tokens library, one mode per hue: set the mode on a section and everything On color inside follows. On color on `Link (Web)`, `Link (iOS)`, `Description List (Web)` and `Labeled Content (iOS)`, a side-by-side Description List, and Display and Link text styles.

### Changed
- Web: accent colours are the same in every theme, so `colors.css` now holds them once for Light and once for Dark. The variable names stay the same.
- Figma: `_Radio (Web)` and `_Segment (Web)` are private parts of Radio Group and Segmented Control. Use the whole component from the Assets panel; instances you already placed keep working.

### Fixed
- Figma: `Link (Web)` in Body 2 and Caption 1 is drawn at its own size. Both were drawn at the size of Body 1.

## 2.1.0 · 2026-12-21

Mono joins as a fourth theme: white to black, in Light and Dark, with Atkinson Hyperlegible Next on web.

### Added
- All: the Mono theme (モノクロ in Japanese), in Mono Light and Mono Dark. In Light the brand and primary buttons are near black (Gray 900, not pure black) on white; in Dark they are near white on a black page. Status colours, accents and the round corners are the same as Default.
- Web: `applyTheme('mono')`, or `data-theme="mono-light"` and `"mono-dark"` with `loadDisplayFont('mono')`. Headings (Large Title, Title 1 to 3) are Atkinson Hyperlegible Next Bold 700 and other text is Regular 400, with Bold 700 for emphasized text. Japanese keeps the system font.
- iOS: `.dsTheme(.mono)`, with `DSThemeMode.monoLight` and `.monoDark`. Text keeps the system font and Dynamic Type. If you switch over `DSTheme` or `DSThemeMode`, add the new cases. Your own `DSColor` values take optional `monoLight:` and `monoDark:`, which default to `light` and `dark`.
- Figma: Mono Light and Mono Dark modes in the Tokens library, and a Mono page of verified colour pairs in its docs. Accept the Tokens library update in your files to use them.

### Changed
- Figma: every component's description and documentation frame is written from the same source as the repo docs, so Figma, the docs and Figma's AI guidelines say the same thing. Do and Don't boxes no longer cut off long lists.

## 2.0.2 · 2026-12-16

Codex can now follow the same design system workflow as Claude Code.

### Added
- Use $yuanhhou-ds in Codex to compare or sync a component across Figma, React and SwiftUI. Publishing remains a separate request.

### Fixed
- iOS: Text fields in the showcase now keep their VoiceOver labels after you enter text. Follow the updated examples and set an explicit accessibility label on each field.

## 2.0.1 · 2026-12-15

Image Card's link chevron sits on the middle of the label's letters, on web and in Figma.

### Fixed
- Web: the chevron after an Image Card's link label is centred on the label's lowercase letters (a little higher for Japanese), in every brand font and text size. It was centred on the line, level with the capitals, and looked too high. Nothing to change in your code.
- Figma: the `Image Card` chevron sits in a frame with 3 top padding, so it lines up the same way. Publish DS - Components and accept the update in your files.

## 2.0.0 · 2026-12-15

Lighter and more accessible on both platforms: the web package no longer loads 1.4 MB of fonts by itself, prop names follow Figma, every web component takes a ref, and iOS switches themes in place.

### Breaking
- Web: `style.css` no longer loads any fonts. Add them yourself: link the URLs from `fontHrefs()` in `@yuanhhou/ds/fonts`, or `import '@yuanhhou/ds/fonts.css'`. For a smaller icon font, pass the icons you use to `iconFontHref(names)` (about 11 KB instead of 1.4 MB). Without fonts, text falls back to the system font and icons show their names.
- Web: props follow the Figma names. Badge `type` is now `variant` and `badgeStyle` is `appearance`. Card and Image Card `variant` is now `appearance`. Icon `size` and Icon Button `iconSize` take `small`, `medium` or `large` instead of `sm`, `md` or `lg`. Types renamed to match: `ButtonVariant`, `IconButtonVariant`, `BadgeVariant`, `CardAppearance`, `ImageCardAppearance` (new: `BadgeAppearance`, `BadgeSize`, `IconButtonSize`).
- Web: `Accordion` is a native `<details>` and `<summary>`, so the browser's find in page can open it, and it no longer adds a region landmark. Give items the same `name` to make a group where only one is open. If your CSS targeted the old button or region, target `summary` instead.
- iOS: `.dsTextField(isError:)` is now `.dsTextField(error:)` and takes the message, which VoiceOver reads as the field's hint. Keep the same message in the section footer.
- iOS: `DSImageCard` has one badge slot, `badges: [DSBadge]`; `badge:` is gone.

### Added
- Web: `@yuanhhou/ds/fonts` (no React): `fontHrefs()`, `textFontHref`, `iconFontHref(names)`, `displayFontHref`, `dsIconNames` and `dsComponentIconNames`, plus an opt-in `fonts.css`.
- Web: every component takes `ref` (React 19).
- iOS: `DSImageCard(noteIcon:)`, a display-only icon before the note, such as `.lock`. Put the icon here, not inside the note `Text`, which VoiceOver reads as "Lock".
- iOS: `DSColor.uiColor`, a dynamic `UIColor` that follows the theme and Light or Dark, for UIKit-backed controls. `DSTimelineItem` takes an optional `id`. Option enums share the `DSOption` protocol (`title`, `label`, `Sendable`).

### Changed
- Web: Button and Badge labels wrap instead of being cut off at narrow widths and large text.
- Web: a horizontal Image Card narrower than 440 px puts the media on top. If you forced a column with `flex-direction`, give the media and body `flex: 1 0 100%` instead.
- Web: Icon sets its size with a class, not an inline style, so your own `--icon-size` in CSS now applies. Icons are marked `translate="no"`, so page translation leaves their names alone.
- Web: Modal closes on the backdrop only when the press and the release are both on it, and renders its content only while open.
- iOS: the theme is a UIKit trait, so a theme switch redraws in place like Light and Dark. Remove any `.id(theme)` you used to force a rebuild; the screen then keeps its scroll position.
- iOS: Icon Button grows with the text size up to xxxLarge, then shows the Large Content Viewer on a long press.
- iOS: a horizontal Image Card stacks at the accessibility text sizes, its title is a heading at both sizes, and a link card reads title first. Cards draw a filled shape instead of clipping, which costs less in long lists.

### Fixed
- Web: Radio Group's `required` is set on each radio, so screen readers announce it. It was an invalid attribute on the group.
- Web: Input keeps its helper or error text linked when you pass your own `aria-describedby`.
- Web: Link no longer pulls `forwardRef` into every bundle, so an app that uses only Button stays under 1 KB of DS code.

## 1.6.1 · 2026-12-14

Segmented Control reads an option in another language with that language's voice, on web.

### Fixed
- Web: an option's `lang` is now set on the whole segment, so the radio a screen reader announces takes it too. Before, only the visible text had it, and a Japanese option in an English page was read with the English voice. Nothing to change in your code; write the option's `ariaLabel` in the same language.

## 1.6.0 · 2026-12-14

Button can be a link: give it `href` on web and it renders a real link with the button's look.

### Added
- Web: `Button` takes `href` and then renders an `<a>` with the same variants, sizes and icons, plus any link attribute (`target`, `rel`, `download`). Use it for navigation that needs a button's emphasis, such as "View work"; keep a plain `Button` for actions. A link has no Disabled state: leave the link out instead. On iOS the twin is the native `Link` or `NavigationLink` with `.buttonStyle(.ds(...))`, as before.

### Changed
- Web: `Button` shows the documented focus ring (2 px `border/focus`, 2 px offset) on keyboard focus, instead of the browser's own ring.

## 1.5.1 · 2026-12-13

Segmented Control, Toggle and Radio show their state in Windows contrast themes (forced colours) on web.

### Changed
- Figma: the Timeline item boolean `Passed` is now `Show filled marker`, named like `Show label` and `Show description`. Select an item inside a timeline to find it. Publish DS - Components and accept the update in your files.

### Fixed
- Web: in forced colours (a Windows contrast theme), the selected `SegmentedControl` option is drawn in the system highlight colour, a `Toggle` track is outlined and fills with the highlight colour when on, and a checked `Radio` shows its dot. Disabled toggles, radios, checkboxes and segments use the system grey text colour. Nothing to change in your code; the Component documentation in Figma and `docs/components.md` describe it.

## 1.5.0 · 2026-12-06

Timeline markers fill as the progress fill passes them, on web, iOS and in Figma.

### Added
- Figma: `_Timeline Item/Medium` and `/Large` have a `Passed` boolean that fills the marker in `action/primary`. Turn it on for each item the fill reaches. Publish DS - Components and accept the update in your files.
- Web: each `Timeline` marker fills once the fill (`progress` or `--timeline-progress`) is past its centre, with a 0.2 s fade, or at once with `prefers-reduced-motion`. Nothing to change in your code: a scroll-driven fill drives the markers too.
- iOS: `DSTimeline` markers fill with the line: all with `fill: .full`, as the list scrolls with `.scroll`, and all at once with Reduce Motion.

### Fixed
- Figma: Timeline markers are centred on the item's first line like code (the label, or the title when there is no label), and the line starts behind the first marker.

## 1.4.0 · 2026-12-05

All web text now follows the theme's font, not only headings, and the AI gradient keeps text contrast in EVA Light.

### Added
- Figma: the Tokens library has `font/family/text`, `font/family/text-ja` and the `font/weight/text-*` weights per mode, beside the heading ones. In DS - Components the Headline, Body, Button and Caption styles take them on Web (Platform `Web`), so switching the `02 Semantics` mode shows each theme's text font. Accept both library updates in your files.
- Web: `--typography-text-weight-regular|emphasized` per theme, and `--typography-font-family-system`, the fallback stack under every theme font.

### Changed
- Web: body text, buttons, inputs, labels and the Headline, Body, Button and Caption styles use the theme's text font: Noto Serif JP (Regular and Bold) in EVA, Cormorant Garamond (Medium and SemiBold, with BIZ UDPMincho Regular and Bold for Japanese) in Cedar. Default keeps Figtree. `--typography-font-family` and every style's weights now change with `data-theme`, and `applyTheme()` or `loadDisplayFont()` loads the text weights with the heading ones. iOS keeps SF Pro in every theme.
- Web: an element with `data-theme` re-applies its theme's text font, so a themed area inside a page gets its own font. An area drawn in another font still sets `--typography-font-family` and `--typography-font-family-display` on its container.

### Fixed
- All: `ai/gradient/start` in EVA Light is orange 500 (`#B75104`) instead of orange 400, so both AI gradient stops keep 4.5:1 on the blush page and on cards in every theme. The token audit now checks the AI gradient (1,290 pairs).

## 1.3.0 · 2026-12-05

EVA becomes red and black, each theme gets its own heading font on the web, and new grouped list colours let iOS lists follow Apple's grouped backgrounds.

### Added
- Web: a heading font per theme. Large Title and Title 1 to 3 use Noto Serif JP (Bold and Black) in EVA and Cormorant Garamond (Medium and SemiBold) in Cedar, with BIZ UDPMincho for Japanese in Cedar; Default keeps Figtree. Body and UI text stay in Figtree. `applyTheme()` loads the active theme's Google Fonts; if you set `data-theme` yourself, call `loadDisplayFont(brand)`. New CSS variables per theme: `--typography-font-family-display` and `--typography-<style>-weight-regular|emphasized`. iOS keeps SF Pro in every theme.
- All: `background/grouped-primary`, the page behind a grouped list or form, and `background/grouped-secondary`, its rows, like Apple's grouped backgrounds: the page sits one step below the rows in every theme and mode. Web `--color-background-grouped-primary` and `-secondary`, iOS `DSColor.backgroundGroupedPrimary` and `backgroundGroupedSecondary`. Use them for iOS `List` and `Form`.
- Figma: the Tokens library has `font/family/display`, `font/family/display-ja` and the `font/weight/display-*` weights per mode. In DS - Components the heading text styles bind `typography/font-family-display` (Web: the theme's heading font and weights; iOS: SF Pro with Apple's weights), and List Section (iOS) uses the grouped colours. Accept both library updates in your files.

### Changed
- All: EVA is red and black. Light has a blush page (red 50) with white cards, Dark a maroon page (red 900) with red 800 cards; the brand is red (`#DF0526`), the focus ring orange, success lime and promote purple. EVA's brand and error share one red, so errors always show their icon and message.
- All: the red hue is more vivid (red 500 `#DF0526`), so error and red accent colours look brighter in every theme. Each step keeps its luminance, so no contrast ratio changes.
- All: every text, border and on-fill pair passes WCAG AA in all six modes (1,266 pairs checked, the grouped surfaces included).
- Web: headings follow `--typography-font-family-display`. If part of a page uses another font, set both `--typography-font-family` and `--typography-font-family-display` on its container.

## 1.2.0 · 2026-11-28

A `lock` Utility Icon that the Image Card note can show, slots for Image Card badges and Description List items in Figma, and a Toggle knob that follows `radius/full`.

### Added
- All: the `lock` Utility Icon (31 Utility Icons now). Figma `Utility Icon/lock` in Small and Medium, web `<Icon name="lock" />`, iOS `DSIcon.lock`.
- Figma: Image Card has `Show note icon`, on by default: a Small `lock` before the note, for notes about access such as "Password needed". Turn it off for a note that is not about access. In code, pass the icon with the note (web `linkNote`, iOS `note:`).

### Changed
- Figma: Image Card `Badges` and Description List (Web) `Items` are slots, so you add, remove and reorder badges and items in the instance. `Show badge 2` and `Show badge 3` are gone. Publish DS - Components and accept the update in your files.
- Figma: the Toggle (Web) knob is a 20 × 20 shape with `radius/full` corners, as in code. It still draws a circle with the default tokens, and now squares up in a product that sets `radius/full` to 0.

## 1.1.0 · 2026-11-27

New Card, Timeline and Description List, and Image Card becomes a link card, on web, iOS and in Figma.

### Added
- All: Card groups related content on a surface, in Material 3's three styles (Filled, Outlined, Elevated), with Default, Comfortable or no padding, and a Surface setting so it always stands out from what it sits on. Corners follow the brand (`radius/card`). A card can also be one link or button, with the pressed fill and focus ring.
- All: Timeline shows moments in order on a line: experience, milestones, release history. Medium and Large sizes, markers centred on the first line at every text size, and an optional fill in `action/primary`.
- All: Description List shows term and value pairs, such as project facts, as a grid or as rows.
- All: Image Card has Style (Elevated, Outlined, Filled, Plain) and Size (Medium, Large), keeps any media ratio (16:9 by default), takes several badges that wrap, and can be a link card: a link row ("Read the case study") with an optional note ("Password needed") that makes the whole card one link.
- Web: `Card` (`variant`, `padding`, `surface`, `href`), `Timeline` (`size`, `progress`, or `--timeline-progress` from the page, for example from scroll) and `DescriptionList` (`layout="grid" | "rows"`, a real `<dl>`). `ImageCard` gains `variant`, `size`, `mediaRatio`, `titleAs`, `href`, `linkLabel`, `linkNote` and `linkProps`.
- iOS: `.dsCard(_:padding:on:)` and `.buttonStyle(.dsCard)` for a card that is one button or link, `DSTimeline` with `fill: .none`, `.full` or `.scroll` (full with Reduce Motion), and `.labeledContentStyle(.dsStacked)` for the native `LabeledContent`, the iOS Description List. `DSImageCard` gains `style:`, `size:`, `mediaAspectRatio:`, `badges:`, `link:` and `note:`. New `DSSize.iconExtraSmall` (12) for the Timeline marker.
- Figma: pages `Card`, `Description List` (`Description List (Web)`, `Labeled Content (iOS)`) and `Timeline`, each with a `Component documentation` frame; `Image Card` has the new Style, Size, link and note properties. Publish DS - Components and accept the update in your files.

### Changed
- All: Image Card media keeps a 16:9 ratio instead of a fixed 180 height, which is the same size at 320 wide.

## 1.0.0 · 2026-11-23

One colour palette for every brand: Default, EVA, Cedar and the accent colours now all use the same eleven hues, and the Default brand blue is the new blue 500.

### Breaking
- All: the colour primitives are one shared palette, `color/<hue>/<50-900>` for blue, teal, green, lime, yellow, orange, red, magenta, purple, gray and sand, plus `color/white`, `color/black` and `color/alpha/white|black/<10-90>`. The brand ramps `neutral`, `eva/purple`, `eva/lime` and `cedar/linen|oak|honey|sage|smoke|clay|fig`, the accent ramps `accent/<hue>` and the 550 steps are removed. Components only use semantic colours, so nothing changes for them; if you used a primitive directly, use the semantic colour for that job instead (or the shared hue at the same step).
- Web: the CSS variables `--yuanhhouColorNeutral*`, `--yuanhhouColorEva*`, `--yuanhhouColorCedar*`, `--yuanhhouColorAccent*` and `--yuanhhouColor<Hue>550` are removed. New: `--yuanhhouColor<Hue><Step>` for the eleven hues (steps 50 to 900), `--yuanhhouColorWhite` and `--yuanhhouColorBlack`.
- iOS: the matching `DSPrimitive.color…` constants are removed. New: `DSPrimitive.color<Hue><Step>`, `colorWhite` and `colorBlack`.

### Changed
- All: Default brand blue is `#2C6ECB` (was `#0073E5`), with the info, link and focus colours that follow it. Default neutrals are a slightly cool gray; pages stay white and black.
- All: EVA keeps its violet; the neon lime is `#ABF10E`, and the EVA Dark page is a slightly lighter purple (`#400568`).
- All: Cedar's neutrals and brand use the new warm sand hue and look the same; its status colours come from the shared green, blue, red, yellow and magenta, so they are a little more saturated.
- All: every text, border and on-fill pair still passes WCAG AA in all six modes (1,050 pairs checked). Text on the disabled fill is darker in Default Light and Dark (3.6:1 and 2.2:1).
- Figma: the Tokens library's `01 Primitives` has the new palette, and every Token Documentation frame (Primitives, Semantics, EVA, Cedar, Multi-theme, Accent) shows it. The early exploration frames are marked as archive. Accept the library update in your files.

## 0.9.0 · 2026-11-22

Decorative accent colors in ten hues, kept apart from the status colors.

### Added
- All: accent colors for decoration with no meaning, such as category tags, illustrations, charts and gradients, in blue, teal, green, lime, yellow, orange, red, magenta, purple and gray. Each hue has a subtler, subtle and bolder background, a text color and a bolder text color, and a border color, plus one color for text on any bolder fill. They are the same in every brand and change between Light and Dark. Keep using success, warning, error and info for status only.
- All: every accent pair passes WCAG AA in all six modes: accent text 5.48:1 or more on the page and on its own subtler and subtle fills, bolder text 8.06:1 or more, text on a bolder fill 5.0:1 or more, and borders 4.11:1 or more against the page. The pairing rules are in `design-system-rules.md` (Accent colors).
- Web: CSS variables `--color-background-accent-<hue>-subtler`, `-subtle` and `-bolder`, `--color-foreground-accent-<hue>` and `-bolder`, `--color-border-accent-<hue>` and `--color-foreground-accent-on-bolder`, and the primitives `--yuanhhouColorAccent<Hue><Step>`. The demo Colors page shows them in an Accent group.
- iOS: `DSColor.backgroundAccent<Hue>Subtler`, `Subtle` and `Bolder`, `DSColor.foregroundAccent<Hue>` and `<Hue>Bolder`, `DSColor.borderAccent<Hue>` and `DSColor.foregroundAccentOnBolder`, and the primitives `DSPrimitive.colorAccent<Hue><Step>`. The showcase Colors page has an Accent group.
- Figma: the Tokens library has the accent variables in `02 Semantics` (`color/background/accent/<hue>/…`, `color/foreground/accent/<hue>…`, `color/border/accent/<hue>`), the primitives `color/accent/<hue>/100`–`900` and a `Token Documentation — Accent` frame. Accept the library update in your files.

## 0.8.0 · 2026-11-21

New Segmented Control for picking one of a few short options, on web and in Figma; iOS keeps the native control.

### Added
- Web: `SegmentedControl` picks one of 2 to 5 short options that switch a view or a setting right away. Built on native radios, so Tab and the arrow keys work; segments share the width equally and one thumb slides under the choice. Sizes `large` and `small`, `fullWidth`, `disabled` per control or per option, and `ariaLabel` and `lang` for abbreviated or other-language labels.
- Figma: page `Segmented Control` with `Segmented Control (Web)` and `Segment (Web)`, bound to the semantic tokens and following the brand's corners.
- iOS: keep using `Picker` with `.pickerStyle(.segmented)`; Figma shows it on the Segmented Controls page of the iOS System Components file.

## 0.7.0 · 2026-11-17

Heritage Luxury is now Cedar: a woody, apothecary palette with the same contrast as before.

### Breaking
- Web: the theme is renamed. Use `data-theme="cedar-light"` and `"cedar-dark"` (were `heritage-luxury-light` and `heritage-luxury-dark`), and `applyTheme('cedar')` (was `'heritage-luxury'`).
- Web and iOS: the theme's primitives are renamed and recoloured: `--yuanhhouColorCedar<Family><Step>` and `DSPrimitive.colorCedar<Family><Step>`, with the families linen, oak, honey, sage, smoke, clay and fig (were `Heritage` parchment, brass, bordeaux, forest and slate). Components use the semantic tokens, so only code that used these primitives directly needs to change.
- Web and iOS: the unused `alpha/brand` primitives are removed (`--yuanhhouColorAlphaBrand10`–`90`, `DSPrimitive.colorAlphaBrand10`–`90`). Use a semantic token instead.
- iOS: `DSTheme.heritageLuxury` is now `.cedar`, `DSThemeMode.heritageLuxuryLight` and `Dark` are `.cedarLight` and `.cedarDark`, and `DSColor`'s `heritageLuxuryLight` and `heritageLuxuryDark` are `cedarLight` and `cedarDark`. The old `DSTheme` and `DSThemeMode` names still work, marked deprecated, and a saved Heritage Luxury setting still loads as Cedar.
- Figma: the Tokens modes are now `Cedar Light` and `Cedar Dark`, and the primitives are `color/cedar/<family>/<step>`. Accept the library update in your files.

### Changed
- All: Cedar's colours are woody and calm: linen for pages and text, oak for the brand, links and focus, honey for warnings, sage for success, smoke for info, clay for errors, and fig for promote and the end of the AI gradient. Every step is exactly as light as the colour it replaced, so every documented pair keeps its contrast ratio (all text pairs at least 4.5:1, outlines at least 3:1).

## 0.6.1 · 2026-11-12

Modal can now start with focus in a field, such as a password.

### Fixed
- Web: `Modal` focuses the element marked `data-autofocus` when it opens, so a rename or password modal starts in its field. Before, focus always went to the close button: React's `autoFocus` runs before the dialog opens, so the browser drops it. Add `data-autofocus` to the `Input` in the content slot.

## 0.6.0 · 2026-11-12

A Modal for web, built on the native dialog, and a scrim token for the backdrop behind it.

### Added
- Web: `Modal`, a dialog for a short decision or a small task, built on the native `<dialog>`. Focus stays inside it, Escape and the backdrop close it, and focus returns to the button that opened it. Control it with `open` and `onClose`; add `description`, a close button (`closeLabel`), content (children) and `actions` as needed. Set `dismissOnBackdrop={false}` when closing would lose what someone typed. Corners follow the brand (`--radius-dialog`).
- Web and iOS: `color/background/scrim` (`--color-background-scrim`, `DSColor.backgroundScrim`) dims the page behind a modal: black at 40% in Light modes and 60% in Dark modes. Draw nothing on it.
- Figma: `Modal (Web)` on the new Modal page, with Title and Description, a Content slot (put `Input (Web)` in it for a field such as a password) and switches for the description, close button, content and actions. iOS keeps the native `.sheet`, `.alert` and `.confirmationDialog`.

## 0.5.1 · 2026-11-12

Promote badges show their tint again in the Heritage Luxury theme.

### Fixed
- Both: in Heritage Luxury, `background/promote/secondary` is now bordeaux (Light 200, Dark 700; pressed Light 300, Dark 600). It was the same colour as `background/secondary`, so subtle Promote badges had no visible fill on cards. Badge text passes 6.8:1 or better.

## 0.5.0 · 2026-11-12

Corners now follow the brand on web, iOS and in Figma: Default stays round, EVA is sharp and Heritage Luxury is soft.

### Breaking
- Web: in the Default brand, `--radius-control` is now 12px (was 8) and `--radius-card` 16px (was 12), and both change with the brand. If your own UI uses them, check those corners.
- iOS: `DSRadius.control`, `card`, `dialog`, `sheet` and `pill` are deprecated and now hold the Default brand's values (`control` 12, `card` 16). Read `@Environment(\.dsShape)` so corners follow the brand.

### Added
- Both: brand shape. Button, Badge, Icon Button, Image Card and Input (web) take their corners from the brand you already set (`data-theme` or `.dsTheme`): Default round, EVA square, Heritage Luxury soft (controls 8, cards 12, buttons and badges 10). Light and Dark match.
- Web: `--radius-control`, `--radius-card`, `--radius-dialog`, `--radius-sheet` and `--radius-pill` per theme, included in `style.css`.
- iOS: `@Environment(\.dsShape)` returns the brand's radii, and `DSCornerShape(radius:)` draws them, as a capsule when the radius is half the height or more.
- Figma: `radius/control`, `card`, `dialog`, `sheet` and `pill` have a value per brand mode in the Tokens library, and Badge, Icon Button, Input (Web) and Image Card bind to them. Switch the `02 Semantics` mode to see each brand's corners.

### Changed
- Both: native iOS controls (text fields, toggles, segmented pickers, list sections, sheets), Checkbox, Radio and Toggle keep their own corners in every brand.
- iOS: on iPad, the pointer highlight of Button and Icon Button follows the brand's corners.
- Docs: a native SwiftUI `Link` takes the DS button style when a link should look like a button: `Link(destination: url) { Text("Read more") }.buttonStyle(.ds(.secondary))`.

## 0.4.0 · 2026-11-09

Links arrive on web, iOS and Figma, Dark mode's tint is lighter so it passes contrast on every surface, and the iOS text field can show an error.

### Added
- Web: `Link`, an underlined text link in Body 1, Body 2 or Caption 1 (Emphasized weight) in `action/primary`: `import { Link } from '@yuanhhou/ds'`.
- iOS: `.dsLink(.body2)` styles SwiftUI's native `Link` with the same sizes and tint, and no underline. In a sentence, write `Text("Read **[the story](url)**").font(.ds(.body1)).dsLink(.body1)`.
- Figma: `Link (Web)` and `Link (iOS)` on the new `Link` page.
- iOS: `dsTextField(isError:)` draws the Error state from Figma: the value in `foreground/error` and the separator in `border/error`.

### Changed
- Both: `action/primary` in Dark is a lighter blue (`#3A9DFF`, was `#0073E5`), so links, tints and control fills pass 4.5:1 on `background/primary` and `background/secondary`. Expect lighter Toggle tracks, checkmarks and radio dots in Dark.
- Docs: how native iOS controls take the brand (filled with a label uses the `background/brand/primary` pair, tint with no fill uses `action/primary`), sheets as the iOS modal, and the iOS switch's knob and Off track being drawn by the system.

### Fixed
- Figma: `Badge` icons now use the same colour token as the label in every variant. Success, Warning, Error and Promote icons were black, and Info Subtle used the Brand token.

## 0.3.0 · 2026-11-06

The kit is public: install the web package from npm and the iOS package by Git URL without any access set up, with simpler setup on both.

### Breaking
- Web: `Badge` now defaults to Subtle, matching iOS and Figma. Set `badgeStyle="solid"` to keep the old look.

### Added
- Web: `@yuanhhou/ds` is on npm: `npm install @yuanhhou/ds`.
- Web: `applyTheme()` sets the brand and follows the device's Light or Dark.
- Both: an MIT license.

### Changed
- Web: `style.css` now loads the fonts, so remove any Google Fonts link you added for the kit.
- iOS: the Default brand is `.dsTheme(.default)`. `.system` still works but shows a warning.
- Docs: titles on iOS use `.dsTextStyle`, which marks them as headings for VoiceOver. There is also a table of names across platforms, and a list of web tokens and text classes.

### Fixed
- Web: packing the package always builds it first.
- Figma, docs: Subtle is the stated Badge default, and the Badge node id is corrected.

## 0.2.0 · 2026-11-06

The iOS package can now be installed from Git on iOS 17 and later, with accessibility fixes and an updated Accordion chevron.

### Breaking
- iOS: `.dsControlTint()` is no longer public. Call `.dsTheme(_:)` once at the root of the app; it sets the palette and tints native controls.
- iOS: `DSBadge.BadgeType` and `type:` are renamed. Use `DSBadge.Kind` and `kind:`.
- iOS: `Color(dsHex:)` is no longer public. Use `DSColor` and the other tokens.
- iOS: Small `Button` now takes 44 pt in layouts while still drawing at 36 pt, so tight stacks may shift. Pass `expandsHitArea: false` when the parent is already 44 pt tall.

### Added
- iOS: install `YuanhhouDSKit` in Xcode by Git URL with `https://github.com/k619tw/yuanhhou-design-system`.
- iOS: `fullWidth` on the `Button` style, for example `.ds(.primary, fullWidth: true)`.
- iOS: `.dsAccordionList()` for a `Form` or `List` that holds accordions.
- iOS: `.label` on display enums such as `DSTheme` and `DSBadge.Kind`, a `Text` in English or Japanese. `DSShadow.small` for the `shadow/sm` elevation.

### Changed
- iOS: the minimum version is now iOS 17, down from iOS 27.
- Web, Figma: the `Accordion` chevron is Large 24 in `foreground/secondary`.
- iOS, Figma: the `Accordion (iOS)` chevron is `Body 2/Emphasized` in `action/secondary`.
- iOS: `Icon Button` grows with Dynamic Type.

### Fixed
- iOS: `Button` and `Badge` text wraps instead of truncating at large text sizes.
- iOS: Small `Button` now has the 44 pt hit target.
- iOS: `DSButtonLabel` uses the right icon gap for each size (Large 4, Small 8).
- iOS: the `Image Card` shadow uses a token, matching web, instead of a hardcoded black.
- iOS: `DSIconButtonStyle` can now be created from an app.

## 0.1.0 · 2026-11-03

The first release: the design system ships as two packages generated from one Figma source.

### Added
- Components: Accordion, Badge, Button, Checkbox, Icon Button, Image Card, Input, Radio, Toggle and 30 Utility Icons. On iOS, Accordion, Input, Toggle, Checkbox and Radio use the native controls styled with tokens.
- Six color modes: Default, EVA and Heritage Luxury, each in Light and Dark. All 67 audited text and border pairs pass in every mode.
- Web: the package `@yuanhhou/ds` (`npm run build:lib`), with types and one stylesheet; React 19 is a peer dependency.
- iOS: the Swift package `YuanhhouDSKit` with a public API and its own English and Japanese strings.
- Tokens: `tokens/colors.json`, exported from Figma, and `tokens/generate.mjs`, which writes the color files for both platforms.
- Web demo catalog with a page per foundation and component, matching the iOS catalog.
- Appearance setting (System, Light, Dark) in both demos.

### Changed
- Web Accordion takes the iOS look: regular title, Material `chevron_right` / `expand_more` chevron as a display-only icon, text right under the label, inset separator.
- iOS Accordion chevron rotates instead of swapping glyphs, so it animates smoothly.

### Fixed
- iOS: native controls (menu pickers in list rows) now follow a device Light or Dark switch; the tint is a dynamic color.
