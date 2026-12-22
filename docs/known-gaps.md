# Known gaps

What the design system does not do yet, or does differently on purpose.

- Hover and Focus states are not drawn in Figma.
- Icon Button (48, 32) and Input heights are fixed values, not bound to `size/control/*`.
- Utility Icon is Material in Figma; iOS renders the mapped SF Symbol (`DSIcon`). Shared components (Button, Icon Button, Badge) therefore show a Material glyph in Figma that differs from what iOS draws.
- Figma `(iOS)` rows are 52 pt high (Apple kit geometry) and `List Section (iOS)` uses `radius/xl` (24; Apple's inset grouped corner is about 26); SwiftUI draws the real values.
- Accordion (iOS) chevron is `action/secondary` in Figma: 2.1:1 against `background/primary` in Light (Dark 4.2, EVA Light 2.0, EVA Dark 5.8, Cedar Light 10.4, Cedar Dark 5.8, Mono Light 2.1, Mono Dark 4.2), below the 3:1 used for UI icons; reviewed with an accessibility specialist and accepted. Accordion (Web) uses `foreground/secondary`. SwiftUI draws the chevron through the small `.dsAccordion` style because the system chevron cannot be recolored.
- Not built: Select and Tabs on web. iOS uses the native sheet instead of a modal (see `docs/ios.md`).
- `color/background/scrim` (the web modal backdrop) is not drawn in Figma: `Modal (Web)` shows the box only, because the backdrop is page level.
- SwiftUI's `.glassProminent` and `.borderedProminent` fill with `.tint` (`action/primary`) and draw a white label, which is 3.0:1 in Default Dark and EVA Dark and 2.1:1 in Cedar Dark and Mono Dark. Figma's iOS System Components file already uses the `background/brand/primary` and `foreground/brand/on-primary` pair for these; the code does not yet.
- `.tint` also overrides `role: .destructive` on a `.bordered` button, so Delete draws in the brand color rather than red in **iOS System > Buttons**.
- A `.sheet` toolbar's `.confirmationAction` draws tinted text on glass in SwiftUI, while the Figma sheet shows a filled button. Add `.buttonStyle(.glassProminent)` to get the fill.
- The iOS Toggle knob is white and the Off track is the system grey, as iOS draws them, in both `Toggle (iOS)` and the iOS System Components file. A white knob on the On track is 3.0:1 in Default Dark and EVA Dark and 2.1:1 in Cedar Dark and Mono Dark; the knob position still shows On or Off. Not reviewed with an accessibility specialist yet.
- The iOS System Components file's Lists page was removed (it did not translate to SwiftUI); only `Index Bar` and `Header` are left on it. The `Row`, `Row - Button` and `_Separator` instances on other pages (Examples, Activity Views, Alerts, Sliders, Text Fields) no longer have a component behind them.
- `Toggle (iOS)` in DS - Components binds its knob and Off track to variables of the iOS System Components file, while that file imports `Input (iOS)` from DS - Components, so the two libraries depend on each other.
- Brand shape reaches only what the design system draws: Button, Badge, Icon Button, Card, Image Card, Input (Web), Segmented Control (Web) and Video Player (Web). Native iOS controls (TextField rows, Toggle, segmented Picker, List sections, sheets) keep Apple's corners in every brand, and Checkbox, Radio and Toggle (Web) keep their box, circle and track.
- A Plain Image Card that is one link shows its pressed fill over the media on web, but over the whole card on iOS, where `.buttonStyle(.dsCard)` does not know the card style.
- Timeline (web) does not drive its fill from scroll: the page sets `--timeline-progress` (iOS has `fill: .scroll`).
- Timeline (Figma): the item's marker geometry is fixed for the default Platform mode (Web line heights), so in the iOS mode a marker can sit 1 to 2 off the centre of its first line. `Show filled marker` is set by hand per item; in code it follows the fill.
- iOS does not respond to Increase Contrast: the Tokens library has no high-contrast values.
- `DSColor` and `DSTheme` have a fixed set of brands, so adding one changes the public API. Apps cannot bring their own.
- Below iOS 26 the accordion content uses fixed side insets (20 and 16) instead of the system value.
- `DSPrimitive.swift` and `DSDimension.swift` are kept by hand, not generated from Figma.
- Video Player (Web) has no full-screen, captions or speed button, and no scrubbing: its chapters are the way to move. A film that needs those uses `<video controls>`. It is not on the `Parity` page, because its picture moves.
- The iOS System Components file has no video player (Apple's kit has none), so Figma has no picture of the native one.
- Badge, Card and Image Card have no accent option. Link, Description List and Video Player work on an accent section through `On color`; Timeline does not, and neither do the controls that need a neutral surface (Checkbox, Radio, Toggle, Input). Accents are for product UI such as category tags, illustrations and gradients (see Accent colors in `design-system-rules.md`).
- Theme fonts: Figma text styles draw `font/family/text` and `font/family/display` only, so Japanese in Cedar shows Cormorant Garamond's fallback in Figma; the web uses the `-ja` families (BIZ UDPMincho in Cedar). Cormorant Garamond has a small x-height, so Cedar text reads a little smaller than Figtree at the same size, most of all at Caption sizes: there is no size per brand, so Cedar uses Medium (500) for regular text. Atkinson Hyperlegible Next (Mono) has no Japanese, so Japanese in Mono falls back to the system font (Hiragino Sans on Apple devices) on web and in Figma. iOS keeps SF Pro in every brand.
- EVA's brand red is the error red, so an Alert button or an error Icon Button reads like a brand control in EVA. Errors always carry their icon and message, and destructive actions rely on their label ("Delete project") and icon.
- In EVA Dark the decorative red accent fills (`background/accent/red/subtler` red 900 and `subtle` red 800) match the maroon page and cards, so a red accent tag has no visible fill there; its text and border still show. Accents stay the same in every brand by design.
- Display 1 to 3 are web only, on purpose: iOS uses Large Title, the largest Dynamic Type style.
