# Components

Component documentation for the DS - Components Figma file (`GLymoPHNnAmM4irCifF2Ei`) and its React implementation in `web/src/components`. One section per component; the Figma pages carry the same content in a `Component documentation` frame. iOS usage is in [ios.md](ios.md). Each section's When to use, Properties, Do, Don't and Accessibility are written from its manifest in [manifest/](../manifest/README.md): change the manifest and run `node scripts/manifest.mjs`, not those lists and tables here. The rest of each section (anatomy, layout, color tokens, code mapping, the iOS notes) is written by hand. Foundations and global rules live in [design-system-rules.md](../design-system-rules.md); size tokens in [src/styles/tokens.css](../web/src/styles/tokens.css).

| Component | Purpose | Interactive | Figma page |
|---|---|---|---|
| [Button](#button) | Trigger an action | Yes | `Button` |
| [Icon Button](#icon-button) | Icon-only action | Yes | `Icon Button` |
| [Utility Icon](#utility-icon) | Display-only icon (36 Material Rounded) | No | `Icons` |
| [Badge](#badge) | Status label | No | `Badge` |
| [Card](#card) | A surface that groups content, or one link | When it is a link | `Card` |
| [Image Card](#image-card) | Media card with text and actions, or one link (link card) | Via inner controls, or as one link | `Image Card` |
| [Link](#link) | `Link (Web)`: underlined text link. iOS: `Link (iOS)`, the native link with no underline | Yes | `Link` |
| [Input](#input) | `Input (Web)`: single-line text field. iOS: `Input (iOS)` | Yes | `Input` |
| [Toggle](#toggle) | `Toggle (Web)`: on/off switch. iOS: `Toggle (iOS)` | Yes | `Toggle` |
| [Checkbox](#checkbox) | `Checkbox (Web)`, `Checkbox Group (Web)`: choose any number of options. iOS: `Toggle (iOS)` or `Checkmark Row (iOS)` | Yes | `Checkbox` |
| [Radio](#radio) | `_Radio (Web)`, `Radio Group (Web)`: choose exactly one option. iOS: `Picker (iOS)` | Yes | `Radio` |
| [Segmented Control](#segmented-control) | `Segmented Control (Web)`: pick one of 2 to 5 short options that switch a view. iOS: the native segmented `Picker`, in the iOS System Components file | Yes | `Segmented Control` |
| [Accordion](#accordion) | `Accordion (Web)`: expandable section. iOS: `Accordion (iOS)`, the native disclosure group with text | Yes | `Accordion` |
| [Modal](#modal) | `Modal (Web)`: a dialog for a short decision or task. iOS: the native sheet, alert or confirmation dialog | Yes | `Modal` |
| [Description List](#description-list) | `Description List (Web)`: term and value pairs. iOS: `Labeled Content (iOS)`, the native `LabeledContent` | No | `Description List` |
| [Timeline](#timeline) | Moments in order on a vertical line | No | `Timeline` |
| [Video Player](#video-player) | `Video Player (Web)`: a film with named chapters. iOS: the native `VideoPlayer` | Yes | `Video Player` |
| [List Section (iOS)](#list-section-ios) | iOS only: groups iOS rows (Input, Toggle, Checkmark Row, Picker) with a header and footer | Via its rows | `List Section (iOS)` |


## Conventions every component follows
- **Icon rule:** an icon inside something already interactive is a Utility Icon (display only). An icon that triggers an action is an Icon Button.
- **Icons** are chosen through instance swap properties (right panel); **slots** are only for free-form content (card image, accordion content, input trailing action).
- **Color** binds only to the Tokens library (`02 Semantics`) and follows the pairing table in the rules file. All text pairs pass 4.5:1 in all eight modes (Light, Dark, EVA Light, EVA Dark, Cedar Light, Cedar Dark, Mono Light, Mono Dark).
- **Type** uses the text styles `<Style>/Regular|Emphasized`. On web every style follows the brand's fonts: Figtree in Default, Noto Serif JP in EVA, Cormorant Garamond (BIZ UDPMincho for Japanese) in Cedar, Atkinson Hyperlegible Next in Mono, with heavier weights for Large Title and Title 1 to 3 in EVA and Mono (Bold 700; the other styles stay Regular 400). Platform mode `iOS` switches to SF Pro in every brand.
- **Display** (web only) is for the first line of a page (`Display 1`), a page title (`Display 2`) and the title of a full-width section (`Display 3`). Its size follows the window: 42 to 84, 32 to 62 and 28 to 46, one step smaller in Japanese. Everything inside a page or a component stays on Large Title and below. On iOS use Large Title, the largest Dynamic Type style.
- **On color:** a component that also works on a colored section has an `On color` property (web `onColor`). It takes the section's own text color instead of its usual tokens. In Figma set the section frame's `03 Section` mode to the hue, and every On color component inside follows. Today: Link, Description List and Video Player. Buttons, badges and cards bring their own fill, so they need no such setting.
- **States:** Pressed and Disabled are designed. Hover and Focus are not yet in Figma; implement focus as a 2px `--color-border-focus` outline.
- **Forced colours** (Windows contrast themes): the browser replaces background colours there, so a state shown only by a background (a thumb, a knob, a dot) disappears. Such parts also get a `@media (forced-colors: active)` style in system colours (`Highlight` for the selection, `GrayText` for Disabled), as native controls are drawn there. Check it in Chromium with forced colours emulated.
- **Sizes** use size tokens where they exist (icons: `size/icon/*`).
- **Prop names (web, 2.0):** `variant` is always the Figma `Type` (Button, Icon Button, Badge) and `appearance` is always the Figma `Style` (Badge, Card, Image Card). Sizes are words everywhere: `small`, `medium`, `large`.
- **Refs (web):** every component takes `ref` as a prop (React 19). It reaches the root element, or the native `<input>` for form controls, so a form library can register fields and an app can move focus.
- **Platform suffix in the name** tells you where a component can be used:
  | Name | Use on | Today |
  |---|---|---|
  | no suffix | web and iOS (shared) | Button, Icon Button, Utility Icon, Badge, Card, Image Card, Timeline |
  | `(Web)` | web only, because iOS has a native control | `Accordion (Web)`, `Input (Web)`, `Link (Web)`, `Modal (Web)`, `Toggle (Web)`, `Checkbox (Web)`, `Checkbox Group (Web)`, `_Radio (Web)`, `Radio Group (Web)`, `Segmented Control (Web)`, `_Segment (Web)`, `Description List (Web)`, `Video Player (Web)`, `_Video Chapter (Web)` |
  | `(iOS)` | iOS only: the native control shown with our tokens | `Accordion (iOS)`, `Input (iOS)`, `Link (iOS)`, `Toggle (iOS)`, `Checkmark Row (iOS)`, `Picker (iOS)`, `List Section (iOS)`, `Labeled Content (iOS)` |

  An iOS screen uses no-suffix and `(iOS)` components, never `(Web)`; a web screen the reverse. When a platform has the control, no DS component is built there (hard rule, root `CLAUDE.md`): the `(iOS)` copy only shows the native control. Rows go in `List Section (iOS)`. Later, Android gets `(Android)`. Use a variant instead of a separate component only when the parts are the same and only sizes differ.

Each component section has: When to use, Anatomy, Properties, Layout, Color tokens, Do, Don't, Accessibility, Code mapping, Related. Keep this order when adding components.

## Button

Triggers an action or submits a form. Figma: page `Button`, component set `Button` (node `4:94`), 24 variants. iOS: see [ios.md](ios.md).

### When to use
- Use a Button for actions ("Save", "Continue", "Delete account").
- Use a link for navigation to another page or location. When that link needs a button's emphasis (a call to action such as "View work" or "Read the case study"), give the Button an `href`: it is then a real link with the button's look. iOS: `Link` or `NavigationLink` with `.buttonStyle(.ds(...))`.
- Use an [Icon Button](#icon-button) when there is no visible label.

### Anatomy
1. Container (fill and/or outline)
2. Leading icon (optional, display only)
3. Label
4. Trailing icon (optional, display only)

### Properties
| Property | Values | Notes |
|---|---|---|
| Type | Primary (default), Secondary, Tertiary, Alert | Emphasis and intent |
| State | Default, Pressed, Disabled | Pressed = `:active`, Disabled = `disabled`. Hover and Focus are not yet designed in Figma |
| Size | Large (default), Small | |
| Label | text | Text property |
| Show leading icon | boolean, default off | |
| Show trailing icon | boolean, default off | |
| Leading icon | instance swap | Pick any `Utility Icon/*` from the right panel; size follows the Button's size |
| Trailing icon | instance swap | Pick any `Utility Icon/*` from the right panel; size follows the Button's size |

### Types
| Type | Use | Look |
|---|---|---|
| Primary | The single main action on a screen or section | Solid brand fill, light text |
| Secondary | Important but not the main action | Brand outline, brand text, no fill |
| Tertiary | Low emphasis, inline or repeated actions | Brand text only |
| Alert | Destructive or high-risk actions | Tinted error fill, error text |

### Sizes and layout
| | Large | Small |
|---|---|---|
| Height | 48 (hugs: 12 vertical padding + 24 line height) | 36 (hugs: 8 vertical padding + 20 line height) |
| Padding (horizontal / vertical) | 24 (`spacing/300`) / 12 (`spacing/150`) | 16 (`spacing/200`) / 8 (`spacing/100`) |
| Icon gap | 4 (`space/gap/tight`) | 8 (`spacing/100`) |
| Icon size | Medium 20 | Small 16 |
| Text style | `Button 1/Emphasized` (16/24) | `Button 2/Emphasized` (14/20) |
| Corner radius | pill (`radius/pill`; follows the brand: capsule in Default, 0 in EVA, 10 in Cedar) | pill |

Width hugs the label. Both sizes get their height from padding plus the line height (Large 12 + 24 + 12 = 48, Small 8 + 20 + 8 = 36), so they follow the text style: Large is 46 under the iOS typography mode (Platform = iOS, Default density), Small stays 36. Full-width is a layout decision in code, not a variant (`fullWidth` in SwiftUI). Labels wrap rather than truncate. On iOS, Small keeps its drawn 36 pt height with a 44 pt hit area.

### Color tokens (Tokens library, `02 Semantics`)
| Type / State | Fill | Outline | Label and icon |
|---|---|---|---|
| Primary / Default | `background/brand/primary` | none | `foreground/brand/on-primary` |
| Primary / Pressed | `background/brand/primary-pressed` | none | `foreground/brand/on-primary` |
| Secondary / Default | none | `border/brand` | `foreground/brand` |
| Secondary / Pressed | `background/overlay` | `border/brand/pressed` | `foreground/brand` |
| Tertiary / Default | none | none | `foreground/brand` |
| Tertiary / Pressed | `background/overlay` | none | `foreground/brand` |
| Alert / Default | `background/error/secondary` | none | `foreground/error/on-secondary` |
| Alert / Pressed | `background/error/secondary-pressed` | none | `foreground/error/on-secondary` |
| Any / Disabled | `background/disabled` (Primary, Alert) | `foreground/disabled` (Secondary) | `foreground/on-disabled` |

### Do
- Use one Primary Button per view or section.
- Write labels as verb + object, 1 to 3 words: "Save changes", "Add member".
- Pair actions by emphasis: Primary + Secondary, or Secondary + Tertiary.
- Use Alert only for destructive actions, and make the label say what is destroyed ("Delete project").
- Keep icons supportive: the label must make sense without them.

### Don't
- Don't place two Primary Buttons side by side.
- Don't make an action Button (`<button>` with a click handler) navigate; use a link, or a Button with `href` when it needs a button's look. A link opens in a new tab, shows its address and is read as a link.
- Don't turn the icon into its own click target. Icons inside a Button are display only because the Button is already the control. If the icon needs its own action, use an Icon Button next to it.
- Don't use long labels or sentence-length text. At large text sizes or on a narrow screen a label wraps rather than being cut off, on web and iOS, but it should still fit on one line at the default size.
- Don't disable a Button without explaining why (helper text, tooltip on the container).
- Don't hardcode colors or sizes; bind to tokens.

### Accessibility
- Use a real `<button>` (or `type="submit"`). Never a `div`. With `href` it is a real `<a href>`: screen readers call it a link, and Enter opens it (Space does not, as for any link).
- A link has no Disabled state: leave the link out until it can be followed, or show a disabled Button without `href`.
- Visible focus ring: `outline: 2px solid var(--color-border-focus)` with 2px offset (not yet in Figma).
- Disabled: use `disabled` for native buttons or `aria-disabled="true"` if it must stay focusable.
- Small (36) needs a 44 by 44 hit area on touch: pad the clickable element, keep the visual size.
- Label contrast passes 4.5:1 in all Tokens modes (audited).

### Code mapping
Source: `web/src/components/Button`.
```tsx
import { Button } from '../components'

<Button variant="primary" size="large" leadingIcon="add">Save changes</Button>
<Button variant="secondary" href="/work/ds" trailingIcon="arrow_forward">Read the case study</Button>
```
| Prop | Values | Figma |
|---|---|---|
| `variant` | `primary` `secondary` `tertiary` `alert` | Type |
| `size` | `large` `small` | Size |
| `leadingIcon` / `trailingIcon` | Material Symbols name | Show leading/trailing icon + icon swap |
| `fullWidth` | boolean | layout only, not a Figma variant |
| `href` | URL | Renders an `<a>` with the button's look; link attributes (`target`, `rel`, `download`) pass through. Behaviour only, not a Figma variant |

Pressed is `:active` and Disabled is `:disabled` (or `aria-disabled="true"`); they are not props. Focus is a 2px `border/focus` outline with a 2px offset, for both the button and the link. Large's 48px height comes from its 12px vertical padding plus the 24px line height; the outline is a pseudo-element border (not a real border or inset shadow), so it never changes the size and renders evenly on all four edges.

### Related
[Icon Button](#icon-button) · [Utility Icon](#utility-icon) · [Input](#input)

## Icon Button

An interactive button that shows only an icon. Figma: page `Icon Button`, component set `Icon Button` (node `15:99`), 24 variants.

### The icon rule
- **Utility Icon is display only. Icon Button is interactive.**
- If an icon sits inside something already tappable (Button, Badge, card), it is a Utility Icon.
- If the icon itself triggers an action (close, more menu, clear), use an Icon Button. The accordion chevron is display only because the whole header is the button.

### When to use
- Compact actions where the meaning is universal and space is tight: close, more, delete, edit, share, expand.
- Inside other components: the Input's clear button.
- Not for the main action of a view; use a [Button](#button) with a label.

### Properties
| Property | Values | Notes |
|---|---|---|
| Type | Primary (default), Secondary, Tertiary, Alert | Same meaning as Button |
| State | Default, Pressed, Disabled | Hover and Focus not yet designed |
| Size | Large (default), Small | Large 48, Small 32 |
| Icon | instance swap | Pick any `Utility Icon/*` from the right panel. Large uses Large (24), Small uses Medium (20); size is kept when swapping |

### Layout
| | Large | Small |
|---|---|---|
| Box | 48 × 48 | 32 × 32 |
| Icon | 24 | 20 |
| Corner radius | 12 (`radius/control`; follows the brand: 0 in EVA, 8 in Cedar) | 12 |

### Color tokens
| Type / State | Fill | Outline | Icon |
|---|---|---|---|
| Primary / Default | `background/brand/primary` | none | `foreground/brand/on-primary` |
| Primary / Pressed | `background/brand/primary-pressed` | none | `foreground/brand/on-primary` |
| Secondary / Default | none | `border/brand` | `foreground/brand` |
| Secondary / Pressed | `background/overlay` | `border/brand/pressed` | `foreground/brand` |
| Tertiary / Default | none | none | `foreground/brand` |
| Tertiary / Pressed | `background/overlay` | none | `foreground/brand` |
| Alert / Default | `background/error/primary` | none | `foreground/error/on-primary` |
| Alert / Pressed | `background/error/primary-pressed` | none | `foreground/error/on-primary` |
| Any / Disabled | `background/disabled` / none | `foreground/disabled` (Secondary) | `foreground/on-disabled` |

### Do
- Give every Icon Button an accessible name (`aria-label="Close"`).
- Use well-known icons only: `close`, `more_horiz`, `delete`, `edit`, `share`, `expand_more`.
- Add a tooltip for any icon that is not instantly obvious.
- Keep a 44 × 44 touch target; Small (32) needs extra hit padding.
- Swap the icon through the `Icon` property rather than detaching.

### Don't
- Don't use an Icon Button as decoration; use a Utility Icon.
- Don't use ambiguous icons without a label or tooltip.
- Don't put an Icon Button inside a Button (nested interactive controls).
- Don't recolor the icon manually; the color comes from Type and State.
- Don't group more than three Icon Buttons in a row; use a "more" menu.

### Accessibility
- Real `<button type="button" aria-label="…">`; the icon is `aria-hidden="true"`.
- Toggle-style buttons also need `aria-expanded` or `aria-pressed`.
- Visible focus ring using `--color-border-focus`.

### Code mapping
Source: `web/src/components/IconButton`.
```tsx
import { IconButton } from '../components'

<IconButton icon="close" aria-label="Clear" variant="tertiary" size="small" iconSize="medium" />
```
`aria-label` is required by the type. `variant`: `primary` `secondary` `tertiary` `alert`; `size`: `large` (48) `small` (32); `iconSize`: `large` (default, 24) or `medium` (20, used when nested in Input and the Modal header). Pressed is `:active`, Disabled is `disabled`.

### Related
[Utility Icon](#utility-icon) · [Button](#button) · [Accordion](#accordion) · [Input](#input)

## Utility Icon

A display-only icon from Material Symbols Rounded. Figma: page `Icons`, 36 component sets named `Utility Icon/<name>`, each with a `Size` variant.

### When to use
- To support a label or status inside something that is already interactive or purely informational: Button, Badge, Input, list rows.
- Not clickable. If the icon needs to trigger an action, use an [Icon Button](#icon-button).

### Icons (v1, 36)
`home` `search` `menu` `close` `settings` `person` `favorite` `star` `add` `remove` `check` `arrow_back` `arrow_forward` `chevron_left` `chevron_right` `expand_more` `expand_less` `more_horiz` `more_vert` `delete` `edit` `share` `info` `warning` `error` `notifications` `mail` `calendar_today` `visibility` `download` `lock` `play_arrow` `pause` `replay` `volume_off` `volume_up`

The set name is the Material Symbols ligature name, so `Utility Icon/search` maps to the text `search` in the Material Symbols Rounded font.

### Properties
| Property | Values | Notes |
|---|---|---|
| Size | Small (default), Medium, Large | Small 16 (`size/icon/sm`), Medium 20 (`size/icon/md`), Large 24 (`size/icon/lg`) |

The glyph color defaults to `foreground/primary`. In components it is overridden to match the surrounding text (for example `foreground/brand/on-primary` inside a Primary Button).

### Choosing a size
| Context | Size |
|---|---|
| Button Large, Input, Icon Button Small | Medium (20) |
| Button Small, Badge | Small (16) |
| Icon Button Large | Large (24) |

### How icons are swapped in components
Button, Badge, Input and Icon Button expose an **instance swap** property. Select the icon layer and pick another `Utility Icon/*` from the right panel. The Size is kept when swapping. Do not detach instances.

### Do
- Use icons to reinforce meaning, never as the only carrier of meaning.
- Keep one icon style (rounded, regular weight) across the product.
- Use the size that matches the surrounding text and control.
- Add new icons as new `Utility Icon/<material_name>` sets with the same three sizes, bound to the size tokens.

### Don't
- Don't make a Utility Icon clickable or add a click handler to it.
- Don't scale an icon by dragging its handles; change `Size` instead.
- Don't mix in icons from other families (outlined, sharp, custom) without adding them to the set.
- Don't use color alone to separate meaning (success vs error); pair with text.
- Don't recolor outside the token colors.

### Accessibility
- Decorative icons: `aria-hidden="true"` (the label already says it).
- Icons that carry meaning on their own need a text alternative (visually hidden text or `aria-label` on the parent).
- The glyph is a ligature: the icon's name is text in the page. `translate="no"` stops page translation from rewriting it, and the font loads with `display=block`, so an icon is blank while the font loads instead of showing its name.

### Code mapping
Source: `web/src/components/Icon`.
```tsx
import { Icon } from '../components'

<Icon name="search" size="medium" />
```
`name` is the exact Material Symbols name; `size`: `small` (16) `medium` (20, default) `large` (24), mapped to `--size-icon-sm|md|lg`. The component renders `aria-hidden="true"` and `translate="no"`; it is never interactive. See `web/src/styles/tokens.css`.

The font is not in `style.css`. Put `fontHrefs()` in `<link rel="stylesheet">` tags (or import `@yuanhhou/ds/fonts.css`): it loads Material Symbols Rounded cut to the 36 Utility Icons and the icons the components draw, about 11 KB instead of 1.4 MB. An app that shows other icons passes its own list, `fontHrefs(['search', 'pets'])`: an icon missing from the list shows nothing. `dsIconNames` lists the 36.

### iOS
Figma shows the Material glyph because Utility Icon is shared. On iOS the same icon renders as the mapped SF Symbol (`DSIcon.search.image`, see [ios.md](ios.md)), sized with the same `size/icon/*` tokens. `(iOS)` components in Figma draw SF Symbol glyphs directly (SF Pro, sized by a text style), never Material icons.

### Related
[Icon Button](#icon-button) · [Button](#button) · [Badge](#badge)

## Badge

A small, non-interactive status label. Figma: page `Badge`, component set `Badge` (node `75:191`), 24 variants.

### When to use
- To show status or category: "New", "Paid", "Overdue", "Beta".
- Inside cards, table rows and list items next to a title.
- Not for actions or filters; use a Button or a selectable chip for that.

### Properties
| Property | Values | Notes |
|---|---|---|
| Type | Brand (default), Info, Success, Warning, Error, Promote | Meaning |
| Style | Solid, Subtle (default) | Solid = high emphasis, Subtle = low emphasis |
| Size | Medium (default), Small | |
| Label | text | |
| Show icon | boolean, default on | In code a Badge has no icon unless `icon` is set |
| Icon | instance swap | Display-only `Utility Icon/*` (Small, 16) |

### Types
| Type | Meaning |
|---|---|
| Brand | Product or feature highlights |
| Info | Neutral information |
| Success | Completed, approved, healthy |
| Warning | Needs attention, not blocking |
| Error | Failed, blocked, overdue |
| Promote | Promotions, new or upgraded features |

Brand and Info currently share the same colors in the Tokens library, so they look identical.

### Layout
| | Medium | Small |
|---|---|---|
| Height | 24 | 20 |
| Padding | 8 horizontal, 4 vertical | 8 horizontal, 2 vertical |
| Gap (icon to label) | 4 (`spacing/50`) | 4 |
| Text style | `Caption 1/Emphasized` (12) | `Caption 2/Emphasized` (11) |
| Corner radius | pill (`radius/pill`; follows the brand: capsule in Default, 0 in EVA, 10 in Cedar) | pill |

### Color tokens
| Style | Fill | Text and icon |
|---|---|---|
| Solid | `background/<type>/primary` | `foreground/<type>/on-primary` |
| Subtle | `background/<type>/secondary` | `foreground/<type>/on-secondary` |

Replace `<type>` with brand, info, success, warning, error or promote.

### Do
- Keep labels to 1 or 2 words, sentence case.
- Use Subtle by default; use Solid when the status must stand out.
- Match the type to meaning: Success for good, Error for failed.
- Combine color with text (and optionally an icon) so color is never the only signal.
- Place the Badge next to the thing it describes (title, name, row).

### Don't
- Don't make a Badge clickable, removable or expandable.
- Don't use Error and Warning for decoration.
- Don't show more than two Badges on one item.
- Don't write long text or full sentences.
- Don't change colors by hand; use Type and Style.

### Accessibility
- A Badge is plain text, not a control: `<span class="badge">`.
- When the Badge changes live (such as a status), wrap it in a `role="status"` region.
- Contrast: all Type and Style combinations pass 4.5:1 (audited).

### Code mapping
Source: `web/src/components/Badge`.
```tsx
import { Badge } from '../components'

<Badge variant="success" appearance="subtle" size="medium" icon="check">Paid</Badge>
```
`variant` is the Figma `Type`: `brand` `info` `success` `warning` `error` `promote`; `appearance` is the Figma `Style`: `solid` `subtle` (default `subtle`); `size`: `medium` `small`; `icon` is an optional Material Symbols name (display only, 16px). It renders a plain `<span>`. A long label wraps, as on iOS.

### Related
[Image Card](#image-card) · [Utility Icon](#utility-icon)

## Card

A surface that groups related content: a summary, a demo, a list, a set of facts. Figma: page `Card` (node `309:2`), component set `Card` (node `309:76`), 18 variants (Style x Padding x Surface), with a content slot. Shared: the same component on web and iOS (SwiftUI has no card, so iOS has a small custom modifier; see [ios.md](ios.md)). The three styles are Material 3's card types.

### When to use
- To group content that belongs together and set it apart from the page: a summary, a demo, a list of facts.
- As one link or button when the whole card opens something (Card with `href` on web, a `Button` with the card style on iOS).
- For a card led by an image or video, use [Image Card](#image-card) instead.
- Not as page decoration around a single line of text, and not for a whole page section.

### Anatomy
1. Container: the fill, an optional hairline and an optional shadow, in the brand's card corners.
2. Content (slot): anything.

### Properties
| Property | Values | Notes |
|---|---|---|
| Style | Filled (default), Outlined, Elevated | Material 3's card types. Filled is one step off the surface it sits on; Outlined adds a hairline; Elevated adds a hairline and a small shadow |
| Padding | Default, Comfortable, None | Default 16, Comfortable 24, None 0. None is for full-bleed media inside: the card clips it to its corners |
| Surface | Primary (default), Secondary | The background the card sits on. Filled and Outlined take their fill from it, so the card always stands out |
| Content | slot | Any content |

### Layout
| Part | Value | Token |
|---|---|---|
| Padding | 16, 24 or 0 | `space/inset/default`, `space/inset/comfortable` |
| Gap between children (web) | 16 | `space/gap/stack` (iOS: the content's own stack sets the spacing) |
| Corner radius | follows the brand: Default and Mono 16, EVA 0, Cedar 12 | `radius/card` |
| Border (Outlined, Elevated) | 1 | `border/width/thin` |
| Shadow (Elevated) | small | `shadow/sm` |
| Width | fills its container | |

### Color tokens
| Style | On Primary | On Secondary |
|---|---|---|
| Filled | fill `background/secondary` | fill `background/primary` |
| Outlined | fill `background/primary`, edge `border/primary` | fill `background/secondary`, edge `border/primary` |
| Elevated | fill `background/primary`, edge `border/primary`, `shadow/sm` | same |

Text on a card uses the foregrounds for that fill (pairing table in [design-system-rules.md](../design-system-rules.md)): `foreground/primary` and `foreground/secondary` work on both `background/primary` and `background/secondary` in all eight modes. The edge is decorative and keeps Elevated visible in Dark, where shadows don't show. Pressed (card as one link or button): `background/overlay` over the whole card, as on Secondary and Tertiary buttons.

### Do
- Use one style per group of cards.
- Use Filled for most cards; Outlined when cards sit close together or on a busy surface; Elevated for one card that should lift, such as a featured item.
- Set Surface to Secondary when the card sits on `background/secondary`.
- Keep a card that is one link short: its whole text is the link's name.

### Don't
- Don't nest cards inside cards.
- Don't make a card one link and also put buttons or links inside it.
- Don't use a card only to draw a box around one line of text.
- Don't change the corners per card: they come from the brand (`radius/card`).

### Accessibility
- A card is a plain container (`<div>`, or `article`, `section` or `li` through `as`); its content carries the meaning.
- A card that is one link renders an `<a>`: its whole text is the accessible name, so keep it short. Focus shows a 2px `border/focus` outline around the card. On iOS, wrap the card in a `Button` or `NavigationLink`: VoiceOver reads it as one button or link.
- Pressed is a fill, not a color change of the text, so contrast holds.

### Code mapping
Source: `web/src/components/Card`.
```tsx
import { Card } from '@yuanhhou/ds'

<Card appearance="outlined" padding="comfortable">
  <h3 className="text-headline text-emphasized">Card content</h3>
  <p className="text-body-2">Any content goes in a card.</p>
</Card>

<Card href="/work/ds" appearance="elevated">…</Card>
```
`appearance` is the Figma `Style` (`filled`, `outlined`, `elevated`), `padding` is `default`, `comfortable` or `none`, and `surface` is `primary` or `secondary`. With `href` the card renders an `<a>` and gets the pressed fill and focus outline; without it, `as` picks the element (`div` by default).

iOS: the `.dsCard(_:padding:on:)` modifier, and `.buttonStyle(.dsCard)` for a card that is one button or link:
```swift
VStack(alignment: .leading, spacing: DSSpacing.sm) { … }
    .dsCard(.outlined, padding: .comfortable)

NavigationLink { Detail() } label: {
    VStack(alignment: .leading) { … }.dsCard()
}
.buttonStyle(.dsCard)
```
See [ios.md](ios.md).

### Related
[Image Card](#image-card) for a card with media · [Description List](#description-list) for facts inside a card

## Image Card

A card led by media (an image or a video), with badges, a title, a description, and either actions or a link row. Figma: page `Image Card`, component set `Image Card` (node `16:183`), 16 variants (Orientation x Style x Size). Shared: the same component on web and iOS.

### When to use
- To present a self-contained item with a visual: a case study, an article, a product, an event.
- In grids or lists where each item has an image and a short summary.
- As a **link card** when the whole card opens one page: give it a link row instead of actions.
- Not for dense data (use a table or list), for content without media (use [Card](#card)), or for a single big action (use a banner).

### Anatomy
1. Container: the Card styles (fill, hairline, shadow); none for Plain
2. Media (slot)
3. Badge row (optional, a slot that wraps)
4. Title
5. Description
6. Either the actions row (Buttons or Icon Buttons) or the link row: the link label with a `chevron_right` Utility Icon, and an optional note (such as "Password needed")

### Properties
| Property | Values | Notes |
|---|---|---|
| Orientation | Vertical (default), Horizontal | Vertical = media on top, Horizontal = media leading |
| Style | Elevated (default), Outlined, Filled, Plain | Elevated, Outlined and Filled are the [Card](#card) styles (on `background/primary`). Plain has no container: no fill, edge or shadow; the media takes the card corners and the text sits under it on the page |
| Size | Medium (default), Large | Large is for a feature card, such as a case study |
| Image | slot | The media: any image or video. Vertical media keeps an aspect ratio: 16:9 by default, any ratio in code |
| Title | text | |
| Description | text | |
| Show badge | boolean, default on | Shows the badge row |
| Badges | slot | Any number of Badge instances (one by default); the row wraps. Add, remove or edit them in the instance |
| Show actions | boolean, default on | A Small Primary Button. Off when the card has a link row |
| Show link | boolean, default off | The link row: the whole card is one link |
| Link label | text | Says where the card goes ("Read the case study") |
| Show note | boolean, default off | A short note after the link, such as "Password needed". It sits in the link row, so it shows only with `Show link` on |
| Note | text | |
| Show note icon | boolean, default on | A Small `lock` Utility Icon before the note. Turn it off for a note that is not about access. In code, pass the icon with the note (web `linkNote`, iOS `note:`) |

### Layout
| | Medium | Large |
|---|---|---|
| Body padding | 16 (`spacing/200`) | 24 (`spacing/300`) |
| Gap between rows (badges, text, actions or link) | 8 (`spacing/100`) | 16 (`spacing/200`) |
| Gap between title and description | 8 (`spacing/100`) | 12 (`spacing/150`) |
| Title | `Headline/Emphasized` | `Title 2/Emphasized` |
| Description | `Body 2/Regular` | `Body 1/Regular` |

| | Vertical | Horizontal |
|---|---|---|
| Width | 320 in Figma, 400 for Large. Code: 320, never wider than its container; give it `width: 100%` (a class) to fill a grid cell | 520 in Figma, 640 for Large. Code: 520, never wider than its container |
| Media | full width, 16:9 by default (180 high at 320 wide) | 200 wide on web, 120 on iOS; full height |

- Plain: the body has 16 top padding only (Vertical) or 16 leading padding only (Horizontal), in both sizes.
- Horizontal stacks like Vertical when the text would get too narrow: on web when the card is under 440 px wide (a container query, so it follows the card, not the window), on iOS at the accessibility text sizes, as Apple's own rows do.
- Badge row: 8 between badges and between rows of badges (`spacing/100`).
- Link row: the label in `Body 2/Emphasized` with a Small `chevron_right` Utility Icon 4 after it (`spacing/50`), centred on the letters. On web that is the middle of the lowercase letters (or of the Japanese characters), because a chevron centred on the line looks too high. In Figma the icon sits in a frame with 3 top padding to match. On iOS the SF Symbol already matches the capitals. The note in `Caption 1/Regular` with its Small `lock` icon 4 before the text (`spacing/50`), 16 after the link (`spacing/200`); the row wraps with 8 between lines.
- Corner radius: `radius/card` (Default and Mono 16, EVA 0, Cedar 12), on the card, or on the media for Plain.
- Elevated: `shadow/sm`. Elevated and Outlined: 1px `border/primary`.

### Color tokens
| Part | Token |
|---|---|
| Container | Elevated and Outlined `background/primary` with a `border/primary` edge; Filled `background/secondary`; Plain none |
| Media placeholder | `background/secondary` |
| Title | `foreground/primary` |
| Description | `foreground/secondary` |
| Link label and chevron | `action/primary` |
| Note and its icon | `foreground/secondary` |
| Pressed (link card) | `background/overlay` over the whole card, or over the media for Plain |
| Focus (link card, web) | 2px `border/focus` outline around the card (4 away for Plain, 2 for the others) |

### Do
- Use media with the same aspect ratio across cards in a group.
- Keep titles to two lines and descriptions to two or three lines.
- Give the media meaningful alt text, or empty alt if it is decorative.
- Use Vertical in grids and narrow layouts; use Horizontal in wide lists.
- Give a link card a label that says where it goes, and a note when something is needed to open it.
- Use Plain when the cards sit in an open layout where a container would add noise.

### Don't
- Don't put several Primary Buttons in one card.
- Don't give one card both actions and a link row: a link card is one link.
- Don't place text on top of the media without a contrast-safe scrim.
- Don't stretch or crop media so faces or key content are cut.
- Don't nest cards inside cards.

### Accessibility
- Web: the card is an `<article>` with the title as a heading (`h3` by default; set `titleAs` to fit the page outline).
- Link card (web): the link is the label (`<a>`), stretched over the whole card, so the whole card is one tap target and one tab stop. Its accessible name is the link label and the title ("Read the case study, Pet insurance"); the note is its description.
- Link card (iOS): wrap the card in one `Button` or `NavigationLink` with `.buttonStyle(.dsCard)`. The card reads as one element; the link row is display only.
- Media: `<img alt="…">`, or `alt=""` when decorative. A video has its own controls and captions.

### Code mapping
Source: `web/src/components/ImageCard`.
```tsx
import { Badge, Button, Icon, ImageCard } from '@yuanhhou/ds'

<ImageCard
  media={<img src="…" alt="…" />}
  badge={<Badge variant="brand" appearance="subtle" size="small">New</Badge>}
  title="Card title"
  description="Short supporting description."
  actions={<Button size="small">Read more</Button>}
/>

<ImageCard
  appearance="plain"
  size="large"
  mediaRatio="4 / 3"
  media={<img src="…" alt="" />}
  badge={<><Badge size="small">Design system</Badge><Badge size="small">iOS</Badge></>}
  title="Pet insurance"
  titleAs="h2"
  description="One line on the problem and the outcome."
  href="/work/pet"
  linkLabel="Read the case study"
  linkNote={<><Icon name="lock" size="small" />Password needed</>}
/>
```
`appearance` is the Figma `Style` (`elevated`, `outlined`, `filled`, `plain`) and `size` is `medium` or `large`. `media` is the Image slot; `mediaRatio` is a CSS aspect ratio (default `16 / 9`). `badge` takes one or more Badges. With `href`, `linkLabel` (required) and `linkNote` (text, with the Small `lock` Icon when the note is about access) draw the link row and make the whole card one link (`linkProps` go on the `<a>`, such as `target`); `actions` are then not shown.

iOS: `DSImageCard` takes the same parts (`style:`, `size:`, `mediaAspectRatio:`, `badges:`, `link:`, `note:`, and `noteIcon:` for the display-only icon, which VoiceOver does not read):
```swift
NavigationLink { CaseStudy() } label: {
    DSImageCard(
        style: .plain, size: .large, mediaAspectRatio: 4 / 3,
        title: "Pet insurance", description: "One line on the problem and the outcome.",
        badges: [DSBadge("Design system", size: .small)],
        link: "Read the case study", note: Text("Password needed"), noteIcon: .lock
    ) {
        Image("pet-cover").resizable().scaledToFill()
    }
}
.buttonStyle(.dsCard)
```
See [ios.md](ios.md).

### Related
[Card](#card) · [Badge](#badge) · [Button](#button) · [Icon Button](#icon-button)

## Link

A text link that takes the user to another page, screen or site. Figma: page `Link`, component sets `Link (Web)` (node `209:13`) and `Link (iOS)` (node `209:20`), 8 variants each. Web underlines links; iOS does not, as in Apple's own apps.

### When to use
- To go somewhere: another page, a section, an external site, a document.
- Inside a sentence (inline) or on its own line under content ("View all", "Read the case study").
- Not for actions that change data (save, delete, submit): use a Button.

### Properties
| Property | Values | Notes |
|---|---|---|
| Size | Body 1 (default), Body 2, Caption 1, Title 3 | Match the size of the text around it |
| On color | False (default), True | True on a colored section: text, underline and focus ring take the section's own text color |
| Label | text | Says where the link goes |

### Layout
| | Body 1 | Body 2 | Caption 1 | Title 3 |
|---|---|---|---|---|
| Text style | `Body 1/Emphasized` | `Body 2/Emphasized` | `Caption 1/Emphasized` | `Title 3/Emphasized` |
| Underline (Web only) | 1px, offset 2px | 1px, offset 2px | 1px, offset 2px | 1px, offset 2px |

In Figma, `Link (Web)` uses the text styles `<Style>/Link`: the Emphasized style with the underline in it. An underline set by hand on the label is stored in the `Label` property, which then gives every size the same text style.

A link has no padding of its own. When it stands alone (not inside a sentence), give it a 44px (44 pt) hit area.

### Color tokens
| Part | Token |
|---|---|
| Text and underline | `action/primary` |
| Focus outline (Web) | `border/focus`, 2px |
| On color: text, underline and focus outline | `section/foreground` in Figma, whose `03 Section` mode is set on the section; the section's own text color in code |

`action/primary` is tint with no fill behind it. It passes 4.5:1 against `background/primary` (lowest: Light, 5.0:1) and `background/secondary` (lowest: Light, 4.67:1) in all eight modes. Prefer `background/primary`. On a colored section, a brand fill or an inverted surface, use `On color`: `action/primary` is not made for those.

### Do
- Write the destination, not "Click here": "Read the rebrand story".
- Use the same size as the surrounding text.
- Keep the underline on web: it is how people tell a link from emphasized text.
- On a colored section or a brand fill, turn `On color` on, so the link takes that surface's own text color (web `onColor`, iOS `.dsLink(_:onColor:)`).

### Don't
- Don't use a link for an action; use a Button.
- Don't remove the underline on web or add one on iOS.
- Don't color links by hand. `On color` is the one other color a link has.

### Accessibility
- Web: a real `<a href>`; keyboard focus shows the 2px `border/focus` outline. Links that open a new tab say so in the label or with visually hidden text.
- iOS: SwiftUI's native `Link`, so VoiceOver reads it as a link and Dynamic Type scales it.
- Color is not the only signal on web (underline). On iOS the link is set apart by the tint and the Emphasized weight, as in the system apps; with `On color` only the weight is left, so keep it on its own line or say where it goes.

### Code mapping
Source: `web/src/components/Link`.
```tsx
import { Link } from '@yuanhhou/ds'

<Link href="/work" size="body-2">Read the rebrand story</Link>
<Link href="/work" onColor>Read the rebrand story</Link> {/* on a colored section */}
```
iOS: `Link("Read the rebrand story", destination: url).dsLink(.body2)`, and on a colored section `.dsLink(.body2, onColor: DSColor.foregroundAccentOrangeOnBold)`; see [ios.md](ios.md).

### Related
[Button](#button) for actions.

## Input

A single-line text field with a label and helper text. Figma: page `Input`, component set `Input (Web)` (node `18:109`), 8 variants. **Web only.** On iOS use [Input (iOS)](#ios-input-ios), on the same page.

### When to use
- For short free-text values: name, email, search, URL.
- Not for long text (use a textarea) or for picking from a fixed list (use a select).

### Anatomy
1. Label
2. Field (outline)
3. Leading icon (optional, display only)
4. Value or placeholder
5. Trailing action (optional, interactive: an [Icon Button](#icon-button))
6. Helper text (or error message)

### Properties
| Property | Values | Notes |
|---|---|---|
| State | Default, Focus, Error, Disabled | Focus = `:focus-visible`, Error = `aria-invalid="true"`, Disabled = `disabled` |
| Size | Medium (default), Large | Medium: a 40 field. Large: a 48 field |
| Label | text | Required for accessibility |
| Value | text | Placeholder or entered value |
| Helper | text | Help or error message |
| Show label | boolean, default on | |
| Show helper | boolean, default on | |
| Show leading icon | boolean, default off | |
| Leading icon | instance swap | Display-only `Utility Icon/*` (Medium, 20), default `search` |
| Show trailing action | boolean, default off | |
| Trailing action | slot | Holds an Icon Button, default `close` (clear). Change the icon via the Icon Button's `Icon` property |

### Layout
| | |
|---|---|
| Width | 320 (fill in code) |
| Field height | 40 (Medium) or 48 (Large) |
| Field padding | 12 horizontal (`spacing/150`) |
| Gap inside field | 8 (`spacing/100`) |
| Gap label, field, helper | 4 (`spacing/50`) |
| Corner radius | 12 (`radius/control`; follows the brand: 0 in EVA, 8 in Cedar) |
| Label | `Body 2/Emphasized` |
| Value | `Body 1/Regular` |
| Helper | `Caption 1/Regular` |

### Color tokens
| State | Outline | Fill | Value | Helper |
|---|---|---|---|---|
| Default | `border/tertiary` | `background/primary` | `foreground/secondary` (placeholder) | `foreground/secondary` |
| Focus | `border/focus`, 2px | `background/primary` | `foreground/primary` | `foreground/secondary` |
| Error | `border/error`, 1.5px | `background/primary` | `foreground/primary` | `foreground/error` |
| Disabled | `border/primary` | `background/secondary` | `foreground/disabled` | `foreground/disabled` |

The Default outline uses `border/tertiary` (not `secondary`) so the field boundary passes 3:1 against the surface.

### Do
- Always show a visible label. Hide it only when another visible label already names the field.
- Use helper text for format hints ("Use your work email") before the user makes an error.
- Write errors that say how to fix it: "Enter an email like name@company.com".
- Validate on blur or submit, not on every keystroke.
- Use the right `type`, `autocomplete` and `inputmode` for the data.
- Keep the clear button only when it saves effort (search, long values).

### Don't
- Don't use the placeholder as the label; it disappears while typing and has low contrast.
- Don't communicate an error with the red outline alone; always include the message text.
- Don't put a mandatory action in the leading icon; it is display only.
- Don't disable fields to hide validation problems.
- Don't shrink the field below 40 pt on touch devices or make the clear button the only touch target.

### Accessibility
- `<label for>` linked to the input; helper and error via `aria-describedby`.
- Error: `aria-invalid="true"` and the message in the described-by element.
- An error that appears is not announced by itself. On submit, move focus to the first invalid field (`ref` reaches the `<input>`): the screen reader then reads its label, that it is invalid, and the message.
- The clear Icon Button needs `aria-label="Clear"` and should return focus to the input.
- Focus ring is 2px `border/focus`; do not remove it.

### Code mapping
Source: `web/src/components/Input`.
```tsx
import { IconButton, Input } from '../components'

<Input
  label="Email"
  helper="Use your work email"
  leadingIcon="mail"
  size="medium"
  trailingAction={<IconButton icon="close" aria-label="Clear" variant="tertiary" size="small" iconSize="medium" />}
/>
```
`invalid` sets the Error state (`aria-invalid`, red outline); keep `helper` as the error message. `size`: `medium` (40) or `large` (48). Focus is `:focus-within`; Disabled is the native `disabled` attribute. The label is linked with `htmlFor` and the helper with `aria-describedby` automatically; an `aria-describedby` you pass is added after the helper, not instead of it. `ref` reaches the `<input>`.

### iOS: Input (iOS)
Apple has a native text field, so there is no DS input on iOS (hard rule: native first). Figma shows the native field instead: component set `Input (iOS)` (node `116:51`) on the `Input` page, copied from Apple's iOS kit and bound to the Tokens library so it follows all eight modes, 6 variants, `Platform` mode iOS. It is a bare row: place it in [List Section (iOS)](#list-section-ios), which draws the background, corners, header and footer.

| Property | Values | Notes |
|---|---|---|
| State | Placeholder, Focused, Typing, Value Entered, Error, Disabled | Typing shows the clear button: SF Symbol `xmark.circle.fill`, `Body 1/Regular`, `foreground/secondary` |
| Value | text | |
| Show separator | boolean, default on | Turn off on the last row of a section |

| Part | Value / token |
|---|---|
| Row | width 402, height 52 with the separator (Apple geometry), padding 16 horizontal (`spacing/200`), no fill (the section draws it) |
| Value | `Body 1/Regular`: `foreground/primary`; placeholder `foreground/secondary`; disabled `foreground/disabled`; Error `foreground/error` |
| Cursor | 2 × 22, `action/primary` (the app tint) |
| Separator | 1 (`border/width/thin`), inset 16, `border/primary`; `border/error` in Error |

Helper and error text belong to the section footer, not the row. SwiftUI: `TextField("Email", text: $email, prompt: Text("name@company.com")).accessibilityLabel(Text("Email")).dsTextField()` (or `SecureField`) in a `Form` section. The label is needed: SwiftUI shows the title as the placeholder but does not make it the accessibility label, so a field with text has no spoken name without it. The footer text is `Text("…").dsTextFieldFooter(isError: true)`. Pass the same message to `.dsTextField(error: "…")` for the Error state: the value in `foreground/error`, the row separator in `border/error` (disabled wins over error), and the message read by VoiceOver with the field, since the footer is a separate element. SwiftUI's `TextField` has no clear button, so the Typing state's clear button is a design reference only. See [ios.md](ios.md).

### Related
[Icon Button](#icon-button) · [Utility Icon](#utility-icon) · [Toggle](#toggle)

## Toggle

An on/off switch for a setting that takes effect immediately. Figma: page `Toggle`, component set `Toggle (Web)` (node `18:167`), 4 variants. **Web only.** On iOS use [Toggle (iOS)](#ios-toggle-ios), on the same page.

### When to use
- For binary settings that apply right away: "Notifications", "Dark mode", "Auto-renew".
- Not for choices that are submitted with a form (use a checkbox) or for choosing among more than two options (use radio buttons or a select).

### Properties
| Property | Values | Notes |
|---|---|---|
| Checked | Off (default), On | `:checked` on the switch |
| State | Default, Disabled | Hover and Focus not yet designed |
| Label | text | |
| Show label | boolean, default on | |

### Layout
| | |
|---|---|
| Track | 44 × 24, radius full (`radius/full`), padding 2 |
| Knob | 20 × 20, radius full (`radius/full`), left when Off, right when On |
| Gap to label | 8 (`spacing/100`) |
| Label | `Body 1/Regular` |

### Color tokens
| Checked / State | Track | Knob | Label |
|---|---|---|---|
| Off, Default | `border/tertiary` | `background/primary` | `foreground/primary` |
| On, Default | `action/primary` | `background/primary` | `foreground/primary` |
| Off, Disabled | `border/primary` | `background/primary` | `foreground/disabled` |
| On, Disabled | `background/disabled` | `background/primary` | `foreground/disabled` |

### Do
- Make the result immediate; no "Save" step.
- Use a label that describes the setting, not the action: "Email notifications", not "Turn on email".
- Keep On meaning "feature active" so the state is obvious without reading the label.
- Make the label part of the click target.
- Show a brief confirmation if the change has side effects.

### Don't
- Don't use a Toggle inside a form that needs a Submit button to apply.
- Don't use opposite meanings for On and Off in different places.
- Don't rely on color alone to show On; the knob position also signals it.
- Don't stack more than 5 Toggles without grouping and headings.
- Don't use a Toggle to trigger an action (use a Button).

### Accessibility
- A native `<input type="checkbox" role="switch">` inside a `<label>`, so screen readers announce a switch that is on or off.
- Space toggles it.
- Visible focus ring: `outline: 2px solid var(--color-border-focus)` (not yet in Figma).
- Track contrast against the surface: both Off (`border/tertiary`) and On (`action/primary`) pass 3:1 in all eight modes. Do not use `action/secondary` for the Off track; it is 2.1:1 in Light.
- Forced colours (web): the track and knob are drawn in system colours, an outlined track with the knob on the left for Off and a filled `Highlight` track for On. The iOS Toggle is native and needs nothing.

### Code mapping
Source: `web/src/components/Toggle`.
```tsx
import { Toggle } from '../components'

<Toggle label="Email notifications" defaultChecked />
```
Built on a native checkbox with `role="switch"`, so Off/On is `:checked` and Default/Disabled is `:disabled`; it works in forms and with `onChange`. The label is part of the click target.

### iOS: Toggle (iOS)
Apple has a native switch, so there is no DS toggle on iOS (hard rule: native first); Figma shows the system switch, copied from Apple's iOS kit. Apple's green On track is replaced by `action/primary`, the brand control tint, so it follows the theme (brand blue in Default, red in EVA, sand in Cedar, near-black or gray in Mono). The Off track and the knob are what iOS draws and an app cannot recolor, so they are not DS tokens: `Labels/Tertiary` at 30% and `Grays/White`, both from the iOS System Components file. Figma: page `Toggle`, component set `Toggle (iOS)` (node `117:22`), 4 variants, `Platform` mode iOS.

| Property | Values | Notes |
|---|---|---|
| Checked | Off, On | |
| State | Default, Disabled | Disabled is the system 50% opacity |
| Label | text | |
| Show separator | boolean, default on | Turn off on the last row of a section |

| Part | Value / token |
|---|---|
| Row | width 402, height 52 with the separator, padding 16 horizontal (`spacing/200`), no fill (the section draws it), separator `border/primary` |
| Label | `Body 1/Regular`, `foreground/primary`; `foreground/disabled` when Disabled |
| Switch | 64 × 28, radius full; On `action/primary`, Off `Labels/Tertiary` at 30% (iOS System Components file, the system grey) |
| Knob | 38 × 24, radius full, `Grays/White` (iOS System Components file), small shadow |

It is a bare row: place it in [List Section (iOS)](#list-section-ios). The switch and knob sizes are Apple geometry, not tokens. SwiftUI: `Toggle("Auto-renew", isOn: $on)` with `.dsTheme(_:)` set once on the app. Do not redraw it.

### Related
[Input](#input) · [Accordion](#accordion)

## List Section (iOS)

iOS only. The native grouping of rows in a Form or List (SwiftUI `Section` inside `Form`). Figma: page `List Section (iOS)`, component set `List Section (iOS)` (node `120:49`), 2 variants, `Platform` mode iOS. Examples with inputs, toggles, an error, checkmark rows, an inline picker and a menu picker are in the `Examples` frame on the same page.

### When to use
- To group related iOS rows: sign-in fields, settings toggles, a short form.
- Not on web (use the web components in a normal layout).

### Properties
| Property | Values | Notes |
|---|---|---|
| State | Default, Error | Error colors the footer `foreground/error`; also set the failing row to `State=Error` |
| Rows | slot | `Input (iOS)`, `Toggle (iOS)`, `Checkmark Row (iOS)`, `Picker (iOS)`, `Accordion (iOS)` and `Labeled Content (iOS)` instances, as many as needed. Turn `Show separator` off on the last row |
| Header | text | |
| Show header | boolean, default on | |
| Footer | text | Helper text, or the error message in Error |
| Show footer | boolean, default on | |

### Layout and tokens
| Part | Value / token |
|---|---|
| Section | width 402, padding 16 (`spacing/200`), gap 8 (`spacing/100`), page `background/grouped-primary` (like `systemGroupedBackground`) |
| Rows | `background/grouped-secondary` (like `secondarySystemGroupedBackground`), radius 24 (`radius/xl`; Apple's inset grouped corner is about 26), clips content |
| Header | `Body 2/Regular`, `foreground/secondary`, inset 16 |
| Footer | `Caption 1/Regular`, `foreground/secondary` (`foreground/error` in Error), inset 16 |

### Do
- Group rows that belong together, and give each section a short header when a screen has more than one.
- Put helper and error text in the section footer; in Error, also set the failing row to `State=Error`.
- Turn `Show separator` off on the last row.
- Use the grouped pair: the page on `background/grouped-primary`, the rows on `background/grouped-secondary`.

### Don't
- Don't draw section cards by hand on iOS; use `Form` or `List` with `Section`, so SwiftUI draws the corners, separators and spacing.
- Don't use the grouped pair for pages and cards; they stay on `background/primary` and `background/secondary`.
- Don't put long text in a footer; keep it to a line or two and link to a page for more.

### Accessibility
- Give every field row its own accessibility label: the section header does not name the field, and SwiftUI does not make a `TextField`'s title its label.
- The footer is plain text, so VoiceOver reads an error with the section and color is never the only signal.
- Rows grow with Dynamic Type; never fix their height.

### Code mapping
```swift
Form {
    Section {
        TextField("Name", text: $name).accessibilityLabel(Text("Name")).dsTextField()
        SecureField("Password", text: $password).accessibilityLabel(Text("Password")).dsTextField()
    } header: {
        Text("Account")
    } footer: {
        Text("Use the email you signed up with.").dsTextFieldFooter()
    }
    .listRowBackground(Rectangle().fill(DSColor.backgroundGroupedSecondary))
}
.scrollContentBackground(.hidden)
.background(DSColor.backgroundGroupedPrimary)
```
SwiftUI draws the corners, separators and spacing itself; the tokens come from the page background (`.scrollContentBackground(.hidden)` and `.background(DSColor.backgroundGroupedPrimary)`), the row background (`.listRowBackground` with `DSColor.backgroundGroupedSecondary`) and the row modifiers. The grouped pair works like Apple's grouped backgrounds: the page is one step below the rows in every theme and mode. The demo app wraps the two backgrounds as `dsListBackground()` and `dsListRowBackground()`; they are not in the package.

### Related
[Input](#input) · [Toggle](#toggle)

## Checkbox

Chooses any number of options, or agrees to a single statement in a form. Figma: page `Checkbox`, component sets `Checkbox (Web)` (node `82:36`, 9 variants) and `Checkbox Group (Web)` (node `88:171`, 4 variants). **Web only.** On iOS use `Toggle (iOS)` or [Checkmark Row (iOS)](#ios-checkmark-row-ios), on the same page.

### When to use
- Several options can be true at once: notification channels, filters, "I agree to the terms".
- A choice is submitted with a form (Save, Submit) rather than applied immediately.
- Not for a setting that applies at once (use [Toggle](#toggle)) or for exactly one of many (use [Radio](#radio)).

### Properties
| Property | Values | Notes |
|---|---|---|
| Checked | Off (default), On, Mixed | Mixed is the DOM `indeterminate` property: a "select all" parent when only some children are selected |
| State | Default, Error, Disabled | Hover and Focus not yet designed |
| Label | text | |
| Show label | boolean, default on | |

`Checkbox Group (Web)`:

| Property | Values | Notes |
|---|---|---|
| Orientation | Vertical (default), Horizontal | |
| State | Default, Error | Colors only the default options: set Error on any option you add |
| Legend | text | |
| Helper | text | The error message in Error |
| Show helper | boolean, default on | |
| Options | slot | `Checkbox (Web)` instances: add, remove or reorder them (not limited to three) |

### Layout
| | |
|---|---|
| Box | 24 × 24 (`size/icon/lg`), radius 4 (`spacing/xs`, kept smaller than `radius/sm` so it stays a square), stroke 1.5 (`border/width/default`) inside |
| Mark | check or dash, 2.5 stroke, round caps, drawn in `background/primary` |
| Gap to label | 8 (`spacing/sm`) |
| Min height | 40 (`size/control/md`) so rows are easy to hit |
| Label | `Body 1/Regular` |
| Group | legend `Body 2/Emphasized`, gap 4 (`spacing/xs`) between legend, options and helper; horizontal options gap 24 (`spacing/xl`); helper `Caption 1/Regular` |

### Color tokens
| Checked / State | Box fill | Box stroke | Mark | Label |
|---|---|---|---|---|
| Off, Default | `background/primary` | `border/tertiary` | none | `foreground/primary` |
| Off, Error | `background/primary` | `border/error` | none | `foreground/primary` |
| Off, Disabled | `background/primary` | `border/primary` | none | `foreground/disabled` |
| On or Mixed, Default or Error | `action/primary` | `action/primary` | `background/primary` | `foreground/primary` |
| On or Mixed, Disabled | `background/disabled` | `background/disabled` | `background/primary` | `foreground/disabled` |

Group helper: `foreground/secondary`; in Error `foreground/error`.

### Do
- Make the label part of the click target.
- Start unchecked, unless the safe default is on. Never pre-check consent.
- Write labels as short statements of the option: "Email", not "Send me email".
- Use a Checkbox Group with a legend when options belong together.
- Use Mixed only for a parent whose children are partly selected, and make clicking it select or clear all children.

### Don't
- Don't use a Checkbox for an action that takes effect immediately (use Toggle).
- Don't use a Checkbox for mutually exclusive options (use Radio).
- Don't use Mixed as a third answer for a single option.
- Don't rely on color alone for Error; show the message in the helper text.
- Don't put a foreground on the checked box other than `background/primary`: `action/primary` is a light step in Cedar Dark and Mono Dark (white on it is 2.1:1) and in Default Dark and EVA Dark (3.0:1), so white would fail.

### Accessibility
- Native `<input type="checkbox">` inside a `<label>`; Space toggles it. Mixed sets `indeterminate`, which exposes `aria-checked="mixed"`.
- Group: `<fieldset>` with a `<legend>`; the helper is linked with `aria-describedby`; Error sets `aria-invalid` on each checkbox (ARIA has no invalid state for a group).
- Unchecked outline `border/tertiary` and Error outline `border/error` pass 3:1 against the surface in all eight modes; checked fill `action/primary` also passes 3:1.
- Visible focus ring: `outline: 2px solid var(--color-border-focus)` around the box (not yet in Figma).
- Forced colours: the box and the mark show in the system text colour; Disabled uses `GrayText`.

### Code mapping
Source: `web/src/components/Checkbox`, `web/src/components/CheckboxGroup`.
```tsx
import { Checkbox, CheckboxGroup } from '../components'

<Checkbox label="I agree" />
<Checkbox label="Select all" checked={all} indeterminate={some} onChange={...} />

<CheckboxGroup
  legend="Notifications"
  helper="Choose any that apply"
  value={channels}
  onValueChange={setChannels}
  options={[{ value: 'email', label: 'Email' }, { value: 'sms', label: 'Text message' }]}
/>
```
Checked is `:checked` (or `indeterminate` for Mixed); Default, Error and Disabled are the `invalid` and `disabled` props. `CheckboxGroup` is a `fieldset`: pass `disabled` to disable every option, `invalid` for Error.

### iOS
No checkbox on iOS, and no DS checkbox either (native first). Use the native pattern:
```swift
Toggle("I agree to the terms", isOn: $agreed)          // one yes or no
ForEach(options) { option in                             // several of many: checkmark rows bound to a Set
    Button { toggle(option) } label: {
        HStack { Text(option.label); Spacer(); if selection.contains(option) { Image(systemName: "checkmark").foregroundStyle(DSColor.actionPrimary) } }
    }
    .accessibilityAddTraits(selection.contains(option) ? .isSelected : [])
}
```
Put the rows in a `Form` section (Figma: `List Section (iOS)`). Shown in the app under yuanhhou - DS > Checkbox and iOS System > Selection. See [ios.md](ios.md).

### iOS: Checkmark Row (iOS)
The native checkmark row, shown in Figma: component set `Checkmark Row (iOS)` (node `124:58`) on the `Checkbox` page, 4 variants, `Platform` mode iOS. Used for several of many (the checkbox equivalent) and as the options of an inline Picker (the radio equivalent). It is a bare row: place it in [List Section (iOS)](#list-section-ios).

| Property | Values | Notes |
|---|---|---|
| Checked | Off, On | On shows the checkmark |
| State | Default, Disabled | |
| Label | text | |
| Show separator | boolean, default on | Turn off on the last row |

| Part | Value / token |
|---|---|
| Row | width 402, height 52 with the separator, padding 16 horizontal (`spacing/200`), no fill |
| Label | `Body 1/Regular`, `foreground/primary`; `foreground/disabled` when Disabled |
| Checkmark | SF Symbol `checkmark`: the glyph in SF Pro with `Body 1/Emphasized` (17 pt Semibold), `action/primary`; `foreground/disabled` when Disabled. Frame hugs the glyph so it follows the density modes |
| Separator | 1 (`border/width/thin`), inset 16, `border/primary` |

### Related
[Radio](#radio) · [Toggle](#toggle)

## Radio

Chooses exactly one option from a short list. Figma: page `Radio`, component sets `_Radio (Web)` (node `82:59`, 6 variants) and `Radio Group (Web)` (node `88:86`, 4 variants). **Web only.** On iOS use [Picker (iOS)](#ios-picker-ios), on the same page.

### When to use
- One of 2 to 7 options, all of which should be visible at once: delivery speed, plan, payment method.
- The choice is submitted with a form.
- Not for more than about 7 options (use a select), not for on/off (use [Toggle](#toggle)) and not for several answers (use [Checkbox](#checkbox)).

### Properties
| Property | Values | Notes |
|---|---|---|
| Orientation | Vertical (default), Horizontal | Horizontal only for 2 to 3 very short options |
| State | Default, Error | Colors only the default options: set Error on any option you add |
| Legend | text | |
| Helper | text | The error message in Error; edit it on the instance |
| Show helper | boolean, default on | |
| Options | slot | `_Radio (Web)` instances: add, remove or reorder them (not limited to three) |

`_Radio (Web)`:

| Property | Values | Notes |
|---|---|---|
| Checked | Off (default), On | `:checked` |
| State | Default, Error, Disabled | Hover and Focus not yet designed |
| Label | text | |
| Show label | boolean, default on | |

A Radio is always used inside a Radio Group.

### Layout
| | |
|---|---|
| Circle | 24 × 24 (`size/icon/lg`), radius full, stroke 1.5 (`border/width/default`) inside |
| Dot | 16 (`size/icon/sm`) centered, only when On |
| Gap to label | 8 (`spacing/sm`) |
| Min height | 40 (`size/control/md`) |
| Label | `Body 1/Regular` |
| Group | legend `Body 2/Emphasized`, gap 4 (`spacing/xs`); horizontal options gap 24 (`spacing/xl`); helper `Caption 1/Regular` |

### Color tokens
| Checked / State | Circle fill | Circle stroke | Dot | Label |
|---|---|---|---|---|
| Off, Default | `background/primary` | `border/tertiary` | none | `foreground/primary` |
| Off, Error | `background/primary` | `border/error` | none | `foreground/primary` |
| Off, Disabled | `background/primary` | `border/primary` | none | `foreground/disabled` |
| On, Default or Error | `background/primary` | `action/primary` | `action/primary` | `foreground/primary` |
| On, Disabled | `background/primary` | `background/disabled` | `background/disabled` | `foreground/disabled` |

Group helper: `foreground/secondary`; in Error `foreground/error`.

### Do
- Preselect the safest or most common option, unless the choice must be deliberate (then leave all off and require one).
- Keep options short and mutually exclusive; order them logically.
- Show the legend: a group without a visible question is ambiguous.
- Use Horizontal only for 2 to 3 very short options.
- Let the label be part of the click target.

### Don't
- Don't use a lone Radio; one option is a Checkbox.
- Don't use Radio for a list that scrolls or has more than about 7 options.
- Don't let a user deselect a Radio; to allow "none", add a "None" option.
- Don't rely on color alone for Error; put the message in the helper text.

### Accessibility
- Native `<input type="radio">` elements sharing one `name` inside a `<fieldset>` with a `<legend>`. Tab enters the group at the selected radio; arrow keys move and select; Space selects.
- Error sets `aria-invalid` on each radio, and `required` sets the native `required` on each radio, so screen readers say it and the browser checks it. ARIA has no required or invalid state for a group, so neither goes on the fieldset. The helper is linked with `aria-describedby`.
- Unselected ring `border/tertiary` and Error ring `border/error` pass 3:1 against the surface in all eight modes; the selected ring and dot use `action/primary`, which also passes 3:1.
- Visible focus ring: `outline: 2px solid var(--color-border-focus)` around the circle (not yet in Figma).
- Forced colours: the ring and the dot are drawn in system colours, `Highlight` for the selected ring and dot and `GrayText` for Disabled.

### Code mapping
Source: `web/src/components/Radio`, `web/src/components/RadioGroup`.
```tsx
import { RadioGroup } from '../components'

<RadioGroup
  legend="Delivery speed"
  helper="Choose one"
  defaultValue="standard"
  onValueChange={setSpeed}
  options={[
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'drone', label: 'Drone', disabled: true },
  ]}
/>
```
Controlled with `value`, uncontrolled with `defaultValue`. `orientation="horizontal"` lays the options out in a row, `invalid` is Error, `required` means one option must be picked and `disabled` disables the whole group. `Radio` is exported too but should only be used inside a group (it needs a shared `name`).

### iOS
No radio on iOS, and no DS radio either (native first). Use `Picker(selection:)`: `.pickerStyle(.inline)` shows every option with a checkmark on the selected one, `.menu` is compact, `.segmented` fits 2 to 5 short options.
```swift
Picker("Delivery speed", selection: $speed) {
    ForEach(Speed.allCases, id: \.self) { Text($0.label).tag($0) }
}
.pickerStyle(.inline)
```
Shown in the app under yuanhhou - DS > Radio and iOS System > Selection. See [ios.md](ios.md).

### iOS: Picker (iOS)
The native Picker, shown in Figma: component set `Picker (iOS)` (node `125:70`) on the `Radio` page, 4 variants, `Platform` mode iOS. It is a bare row: place it in [List Section (iOS)](#list-section-ios). iOS icons are SF Symbols (glyphs in SF Pro), not Material Utility Icons.

| Property | Values | Notes |
|---|---|---|
| Style | Menu, Checkmark | Menu = `.pickerStyle(.menu)`. Checkmark = one option of `.pickerStyle(.inline)`, an instance of [Checkmark Row (iOS)](#ios-checkmark-row-ios) whose `Label`, `Checked` and `Show separator` are exposed |
| State | Default, Disabled | |
| Label, Value | text | Menu |
| Show separator | boolean, default on | Menu; the Checkmark style uses the nested row's |

| Part | Value / token |
|---|---|
| Menu label | `Body 1/Regular`, `foreground/primary` |
| Menu value and chevron | `Body 1/Regular` in `action/primary`; the chevron is the SF Symbol `chevron.up.chevron.down` (17 pt, the in-row size, not the standalone pop-up button's 18 pt Semibold) |
| Disabled | text and chevron `foreground/disabled` |
| Row | width 402, height 52 with the separator, padding 16 horizontal (`spacing/200`), no fill |

SwiftUI: `Picker("Delivery speed", selection: $speed) { … }` with `.pickerStyle(.menu)` or `.inline`. `.segmented` is shown on the Segmented Controls page of the iOS System Components file (`Ow4FgnInMQhUgn0LEz4ugM`, node `507:24683`); see [Segmented Control](#ios-segmented-control).

### Related
[Checkbox](#checkbox) · [Toggle](#toggle)

## Segmented Control

Picks one of 2 to 5 short options that switch a view or a setting right away. Figma: page `Segmented Control`, component sets `Segmented Control (Web)` (node `281:36`, 2 variants) and `_Segment (Web)` (node `281:19`, 8 variants). **Web only.** On iOS use the native segmented `Picker` ([iOS](#ios-segmented-control)). It follows the HIG segmented control and Material 3 single-select segmented buttons.

### When to use
- Switch between 2 to 5 related views or modes of the same content: language, platform, Day / Week / Month.
- The change applies at once, with no Save step.
- Not for a choice submitted with a form (use [Radio](#radio)), not for on/off (use [Toggle](#toggle)), not for moving to another page (use links or tabs), and not for more than 5 options or long labels (use a select or Radio).

### Anatomy
- Track: `background/secondary`, holds the segments.
- Segment: a short label (text, or text with a small display-only mark).
- Thumb: one raised pill under the selected segment; in code it slides when the selection changes.

### Properties
| Property | Values | Notes |
|---|---|---|
| Size | Large (default), Small | Large 48 high, Small 40 for dense bars; set the same Size on its segments |
| Segments | slot | 2 to 5 `_Segment (Web)` instances; set one to `Selected=On` |

`_Segment (Web)`:

| Property | Values | Notes |
|---|---|---|
| Selected | On (default), Off | Exactly one On |
| State | Default, Disabled | Hover and Focus are not yet designed |
| Size | Large (default), Small | The control's Size |
| Label | text | |

### Layout
| Part | Value / token |
|---|---|
| Track | padding 4 (`spacing/xs`), gap 2 (`spacing/2xs`), radius `radius/pill` (follows the brand) |
| Segment, Large | min height 40 (`size/control/md`), padding 8 × 16 (`spacing/sm`, `spacing/lg`), `Button 2/Emphasized`; the control is 48 high |
| Segment, Small | min height 32 (`size/control/sm`), padding 4 × 12 (`spacing/xs`, `spacing/md`), `Caption 1/Emphasized`; the control is 40 high |
| Width | every segment is as wide as the widest label (equal widths, as on iOS and in Material 3); full width stretches the track |
| Thumb | radius `radius/pill`, effect `shadow/sm` |

### Color tokens
| Part | Token |
|---|---|
| Track | `background/secondary` |
| Thumb | `background/primary` |
| Selected label | `foreground/primary` |
| Unselected label | `foreground/secondary` |
| Disabled label | `foreground/disabled` |

### Do
- Keep labels to one or two words of the same kind.
- Always have one option selected; preselect the most common.
- Name the group (`label`), even when no heading is shown.
- Use Small in dense bars such as the page header.

### Don't
- Don't use more than 5 segments or long labels.
- Don't use it to run an action or open another page.
- Don't mix icon-only and text segments.
- Don't let the labels wrap; shorten them or use a select.

### Accessibility
- Native `<input type="radio">` elements sharing one `name` inside `role="radiogroup"` with `aria-label`. Tab enters at the selected option; arrow keys move and select, skipping disabled options.
- Text pairs pass 4.5:1 in all eight modes: `foreground/primary` on `background/primary`, `foreground/secondary` on `background/secondary`.
- Selection is shown by the thumb and the label color together, not color alone.
- Visible focus ring: `outline: 2px solid var(--color-border-focus)` around the focused segment (not yet in Figma). With reduced motion the thumb moves without animating.
- Forced colours: the track gets an outline, and the thumb and the selected label use `Highlight` and `HighlightText`.
- An option in another language (日本語 in an English page) takes `lang` on the whole segment, radio included, so a screen reader reads its name in that language. Write its `ariaLabel` in the same language.

### Code mapping
Source: `web/src/components/SegmentedControl`.
```tsx
import { SegmentedControl } from '@yuanhhou/ds'

<SegmentedControl
  label="Range"
  defaultValue="day"
  onValueChange={setRange}
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]}
/>
```
Controlled with `value`, uncontrolled with `defaultValue`. `size="small"` is Small, `fullWidth` stretches the track and `disabled` disables the whole control; an option can also be `disabled`. An option's `label` can be text or text with a small mark; give it `ariaLabel` when the visible text is abbreviated ("EN" for English) and `lang` when it is in another language (set on the whole segment, so the radio takes it too). `onValueChange(value, event)` passes the change event too: its `currentTarget` is the chosen segment's radio, which covers the segment.

### iOS: Segmented Control
Apple has a native segmented control, so there is no DS one on iOS (hard rule: native first), and DS - Components has no iOS copy of it: use the Segmented Control on the Segmented Controls page of the iOS System Components file (`Ow4FgnInMQhUgn0LEz4ugM`, node `507:24683`), as sheets are for Modal. Apple draws it, and `.tint` does not reach it, so it keeps Apple's colors and corners in every brand. SwiftUI: `Picker("Range", selection: $range) { … }.pickerStyle(.segmented)`. Do not redraw it. Shown in the app under iOS System > Selection.

### Related
[Radio](#radio) · [Toggle](#toggle)

## Accordion

An expandable section: a header that toggles a content region. It is text based, with the same look as the iOS disclosure group: a label, a chevron and text that opens right under the label. Figma: page `Accordion`, component set `Accordion (Web)` (node `18:221`), 4 variants (one item). **Web only.** On iOS use [Accordion (iOS)](#ios-accordion-ios), on the same page.

### When to use
- To keep long, optional content tidy: FAQs, settings groups, details.
- Not for content everyone must read, or for navigation between pages (use tabs or a menu).

### Anatomy
1. Header row (title and chevron)
2. Content (slot, visible when expanded)
3. Bottom divider, inset from the left

### Properties
| Property | Values | Notes |
|---|---|---|
| Expanded | False (default), True | The `open` state of the `<details>` |
| State | Default, Disabled | Disabled items cannot be toggled |
| Title | text | |
| Content | slot | Any content |

### Chevron
- The chevron is a display-only [Utility Icon](../design-system-rules.md#icons-and-the-display-only-vs-interactive-rule) (Material Symbols Rounded, Large 24), not an Icon Button: the whole header is the button, so there is no nested control.
- It shows `chevron_right` when closed and `expand_more` when open (the same right and down chevrons as iOS), and follows the `Expanded` variant.
- Its color is `foreground/secondary`, which passes the 3:1 used for UI icons against `background/primary` in every mode. [Accordion (iOS)](#ios-accordion-ios) stays on `action/secondary`.

### Layout
| | |
|---|---|
| Width | 480 (fill in code) |
| Header padding | 16 left and right (`spacing/200`), 12 top and bottom (`spacing/150`) |
| Gap title to chevron | 8 (`spacing/100`) |
| Title | `Body 1/Regular` |
| Content padding | 16 left and right, no top padding (the text sits right under the label), 12 bottom (`spacing/150`) |
| Content text (default) | `Body 2/Regular` |
| Divider | 1px under the row (under the content when open), inset 16 from the left, `border/primary`. Never between the header and the content |

### Color tokens
| State | Title | Content text | Chevron |
|---|---|---|---|
| Default | `foreground/primary` | `foreground/secondary` | `foreground/secondary` |
| Disabled | `foreground/disabled` | `foreground/disabled` | `foreground/disabled` |

### Do
- Write titles that predict the content ("Shipping and returns").
- Make the whole header clickable, not just the chevron.
- Keep related items stacked in one group with equal widths.
- Decide group behavior: single-open for long answers, multi-open for independent sections. This is code behavior, not a Figma variant.
- Open the most important item by default only when it is useful on arrival.

### Don't
- Don't hide critical information, errors or required fields inside a closed item.
- Don't nest Accordions.
- Don't make the chevron its own button: the whole header is the button, so the chevron is a display-only Utility Icon.
- Don't change the chevron direction rules (right = closed, down = open, as on iOS).
- Don't put long forms in an item; link to a page.

### Accessibility
- Web: the native `<details>` and `<summary>`. The browser gives the disclosure role and its expanded state, Enter and Space toggle, Tab moves between headers, and find-in-page can open a closed item to show a match (in Chromium).
- The title is a heading inside the summary, so the Headings list still finds it.
- The content is not a `region` landmark, so a long FAQ doesn't fill the landmarks list.
- The whole header is the summary and the chevron is `aria-hidden`, so there is one tab stop. A disabled item has `aria-disabled` and is skipped by Tab.

### Code mapping
Source: `web/src/components/Accordion`.
```tsx
import { Accordion } from '../components'

<Accordion title="Shipping and returns" defaultExpanded>
  Content goes here.
</Accordion>
```
Use `defaultExpanded` (uncontrolled) or `expanded` + `onExpandedChange` (controlled); `disabled` blocks toggling. It renders `<details>` with the header as its `<summary>`; `ref` reaches the `<details>`. The chevron is a display-only Utility Icon (`chevron_right` closed, `expand_more` open) in Figma and in code, so there is no nested button. Give items the same `name` for a group where only one is open at a time (the browser closes the others); leave it out to let several stay open.

### iOS: Accordion (iOS)
Apple has a native disclosure group, so there is no custom accordion on iOS (native first). Figma shows it instead: component set `Accordion (iOS)` (node `137:129`) on the `Accordion` page, 4 variants, `Platform` mode iOS, copied from SwiftUI's `DisclosureGroup` and bound to the Tokens library. The iOS accordion is **text based**: a label with a chevron that opens indented text. It is a bare row: place it in [List Section (iOS)](#list-section-ios).

| Property | Values | Notes |
|---|---|---|
| Expanded | False, True | False shows `chevron.right`, True shows `chevron.down` and the content |
| State | Default, Disabled | |
| Label | text | Header label |
| Content | slot | A text row by default; the slot is free-form but the accordion is text based |
| Show separator | boolean, default on | The separator under the row: under the header when collapsed, under the content when expanded. There is never a separator between the header and the content. Turn off on the last row |

| Part | Value / token |
|---|---|
| Header | height 52 with the separator, padding 16 horizontal (`spacing/200`); label `Body 1/Regular`, `foreground/primary` |
| Chevron | SF Symbol glyph in `Body 2/Emphasized` (15 pt Semibold), `action/secondary`; `foreground/disabled` when Disabled. `action/secondary` is 2.1:1 against `background/primary` in Light (4.2 Dark, 2.0 EVA Light, 5.8 EVA Dark, 10.4 Cedar Light, 5.8 Cedar Dark, 2.1 Mono Light, 4.2 Mono Dark), below the 3:1 used for UI icons. Reviewed with an accessibility specialist and accepted. In SwiftUI this is the one thing the style changes, because the system chevron cannot be recolored |
| Content | text row aligned with the label (16 padding), no top padding, `spacing/150` bottom padding, `Body 2/Regular`, `foreground/secondary` |
| Separator | 1 (`border/width/thin`), inset 16, `border/primary` |

SwiftUI: `DisclosureGroup("Shipping and returns", isExpanded: $open) { Text("…") }` with `.disclosureGroupStyle(.dsAccordion)` in a `Form` section. It is the native `DisclosureGroup` with a small `DisclosureGroupStyle` (`DSAccordion.swift`) that only draws the chevron SF Symbol in `action/secondary` (the system chevron cannot be recolored) and sets the content: Body 2 `foreground/secondary`, aligned with the label (the style changes only the top and bottom row insets and keeps the system leading inset, so the text lines up with the label on every iPhone), no top padding and no separator above it. Set `.dsAccordionList()` on the `Form`, or one-line content is padded to the 44 pt minimum row height. See [ios.md](ios.md).

### Related
[Icon Button](#icon-button) · [Toggle](#toggle)

## Modal

A dialog on top of the page that asks for a short decision or a small focused task. Figma: page `Modal`, component `Modal (Web)` (node `243:4`), no variants: four boolean properties and a content slot. **Web only.** iOS uses the native sheet, alert or confirmation dialog (file iOS System Components, page `Sheets`); see [ios.md](ios.md).

### When to use
- A decision that must be made before going on: discard changes, delete, confirm.
- A small task in context: rename, enter a password, pick one option.
- Not for long forms or flows (use a page), messages that need no answer (use an inline message), or anything the person did not ask for.

### Anatomy
1. Surface: the box, with an edge and a shadow.
2. Title (`Title 3/Emphasized`) and optional description (`Body 1/Regular`).
3. Optional close button: Icon Button, Tertiary, Small, `close`.
4. Optional content slot.
5. Optional actions: one or two Buttons, primary last (right).
6. Backdrop (code only): dims the page behind.

### Properties
| Property | Values | Notes |
|---|---|---|
| Title | text | The decision, as a question or an action. Names the dialog |
| Description | text | What happens next. Read out with the title |
| Show description | boolean, default on | |
| Show close button | boolean, default on | Hide it when one of the actions must be chosen |
| Content | slot | Any content. For a field (rename, password), put `Input (Web)` in it; it fills the width |
| Show content | boolean, default off | |
| Show actions | boolean, default on | One or two Buttons, primary last |

### Layout
| Part | Value | Token |
|---|---|---|
| Width | 480, or the screen minus 16 each side | fixed |
| Padding and gaps | 24 (16 under 480px) | `spacing/300` (`--spacing-xl`; `--spacing-lg` on a phone) |
| Title to description | 8 | `spacing/100` |
| Between actions | 12 | `spacing/150` |
| Corners | follow the brand: Default and Mono 16, EVA 0, Cedar 12 | `radius/dialog` |
| Shadow | large | `shadow/lg` |

On a phone (480px or narrower) the actions share the row equally. A field in the content slot fills the modal's width.

### Color tokens
| Part | Token |
|---|---|
| Surface | `background/primary` |
| Edge | `border/primary`, 1px, decorative: it separates the box from the page in Dark |
| Title | `foreground/primary` |
| Description | `foreground/secondary` |
| Backdrop (code only) | `background/scrim`: `alpha/black/40` in Light modes, `alpha/black/60` in Dark modes |

Title and description pass 4.5:1 on `background/primary` in all eight modes (the pairing table). Nothing is drawn on `background/scrim`; it only dims the page. It is not `background/overlay`, which is the pressed fill of Secondary and Tertiary controls.

### Do
- Write the title as the decision ("Discard this draft?") and label buttons with the action ("Discard"), not "OK".
- Put the primary action last (right); use the Alert button for a destructive action.
- Turn off closing on the backdrop (`dismissOnBackdrop={false}`) when it would lose what someone typed.

### Don't
- Don't open a modal nobody asked for, or open one modal on top of another.
- Don't put a long form or a multi-step flow in a modal; use a page.
- Don't build a custom modal on iOS; use `.sheet`, `.alert` or `.confirmationDialog`.

### Accessibility
- Web: the native `<dialog>` with `showModal()`. Focus moves inside, Tab stays in the modal, the page behind is inert, and Escape closes it.
- Focus starts on the first focusable element (the close button). When the modal holds a field (a rename, a password), put `data-autofocus` on it so focus starts there; React's `autoFocus` does not work in a dialog.
- Focus returns to the control that opened it.
- The title names the dialog (`aria-labelledby`); the description is read with it (`aria-describedby`).
- The close button is an Icon Button with an accessible name ("Close"), passed in as `closeLabel` so it is translated.
- The page behind does not scroll while the modal is open. With reduced motion, it appears without animation.
- A backdrop click closes it only when the press and the release are both on the backdrop, so dragging a text selection out of a field never closes it.

### Code mapping
Source: `web/src/components/Modal`.
```tsx
import { Button, Modal } from '@yuanhhou/ds'

<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Discard this draft?"
  description="Your changes will be lost. You can't undo this."
  closeLabel="Close"
  actions={
    <>
      <Button variant="secondary" onClick={() => setOpen(false)}>Keep editing</Button>
      <Button variant="alert" onClick={discard}>Discard</Button>
    </>
  }
/>
```
`open` is controlled: the close button, Escape and a click on the backdrop call `onClose`, and the modal closes when `open` becomes false. Leave out `closeLabel` to hide the close button. Children go in the content slot. The content is rendered only while the modal is open, so a closed modal runs no effects and loads no images, and each opening starts fresh.

iOS: `.sheet`, `.alert` or `.confirmationDialog`; see [ios.md](ios.md).

### Related
[Button](#button) for the actions · [Icon Button](#icon-button) for close · [Input](#input) in the content slot

## Description List

Term and value pairs: project facts, order details, specifications. Figma: page `Description List` (node `309:974`), component set `Description List (Web)` (node `309:1011`, the web `<dl>`, with a nested `_Description Item`, node `485:178`) and component set `Labeled Content (iOS)` (node `485:294`, the native `LabeledContent` with our style). **Native on both platforms**, so there is no shared component: web uses the HTML description list, iOS uses `LabeledContent`. In Material 3 terms it is a list item with an overline.

### When to use
- To show a few facts as pairs: role, company, dates, platforms; size, price, delivery date.
- Not for data people compare across rows (use a table), or for settings people change (use a form).

### Anatomy
1. Term (the label)
2. Details (the value), under the term, or beside it (Side by side)

### Properties
| Property | Values | Notes |
|---|---|---|
| Layout | Grid (default), Rows, Side by side | Grid: pairs side by side, wrapping into as many columns as fit. Rows: one pair per row with a hairline between. Side by side: the same rows with the term beside its value |
| On color | False (default), True | True on a colored section: text and hairlines take the section's own text color |
| Items | slot | Any number of pairs. Grid: `_Description Item` instances. Rows and Side by side: `Row` frames (a `_Description Item` with 12 above and below) with a `Divider` between them |

`_Description Item`:

| Property | Values | Notes |
|---|---|---|
| Layout | Stacked (default), Side by side | |
| On color | False (default), True | Set it with the list |
| Term | text | Caption 1/Regular, `foreground/secondary`; Side by side: Body 1/Emphasized, `foreground/primary`, 112 wide |
| Details | text | Body 1/Regular, `foreground/primary`, 4 below the term or 24 beside it |

`Labeled Content (iOS)`:

| Property | Values | Notes |
|---|---|---|
| Label | text | |
| Value | text | |
| Show separator | boolean, default on | Off on the last row |
| On color | False (default), True | True on a colored section: the text and hairline take the section's own text color |

A bare row (label above value, SF Pro through the `Platform` mode iOS) for the Rows slot of [List Section (iOS)](#list-section-ios), like `Checkmark Row (iOS)`.

### Layout
| Part | Value | Token |
|---|---|---|
| Term to details | 4 | `spacing/50` |
| Grid columns | as many as fit, at least 200 wide | fixed geometry |
| Grid gap | 24 | `spacing/300` |
| Rows, Side by side | 12 above and below each pair, a 1px hairline between pairs (not above the first or below the last) | `spacing/150`, `border/width/thin` |
| Side by side: term to details | 24. Every term has the same width: the longest one, up to 40% of the list (web); 112 in Figma | `spacing/300` |
| Term | `Caption 1/Regular`; Side by side: `Body 1/Emphasized` | |
| Details | `Body 1/Regular` | |

### Color tokens
| Part | Token |
|---|---|
| Term | `foreground/secondary`; Side by side: `foreground/primary` |
| Details | `foreground/primary` |
| Hairline (Rows, Side by side) | `border/primary` |
| On color: term and details | `section/foreground` in Figma, whose `03 Section` mode is set on the section; the section's own text color in code. The hairline is the same color at 28% |

Both pass 4.5:1 on `background/primary` and `background/secondary` in all eight modes, so a list can sit on the page or on a [Card](#card).

### Do
- Keep terms short and consistent ("Role", "Company", "Dates").
- Use Grid for three to six short facts, Rows when values are long or in a narrow column, and Side by side for a short list read down the page, such as the facts of a chapter.
- Put a list on a Card when it summarises something, such as the facts at the top of a case study.
- On a colored section, turn `On color` on, so the text and hairlines take that section's own text color (web `onColor`, iOS `.dsStacked(onColor:)`).

### Don't
- Don't use it for actions or links that need a tap target; use buttons or links.
- Don't put headings or paragraphs in the details.
- Don't build a custom fact row on iOS; use `LabeledContent` with `.dsStacked`.

### Accessibility
- Web: a real `<dl>` with each pair in a `<div>` (valid HTML), so screen readers announce terms and their values.
- iOS: each `LabeledContent` reads as one element ("Role, Lead designer"), and the text scales with Dynamic Type.
- Term and details pass 4.5:1 on `background/primary` and `background/secondary` in all eight modes, and 7:1 on an accent `bold` section with `On color`.

### Code mapping
Source: `web/src/components/DescriptionList`.
```tsx
import { DescriptionList } from '@yuanhhou/ds'

<DescriptionList
  layout="grid"
  items={[
    { term: 'Role', details: 'Lead designer' },
    { term: 'Dates', details: '2025 to 2026' },
  ]}
/>
```
`layout` is `grid` (default) or `rows`; each item has `term`, `details` and an optional `key`.

iOS: the native `LabeledContent` with the `.dsStacked` style, in a `Form` section or in a stack on a `.dsCard`:
```swift
VStack(alignment: .leading, spacing: DSSpacing.md) {
    LabeledContent("Role") { Text("Lead designer") }
    LabeledContent("Dates") { Text("2025 to 2026") }
}
.labeledContentStyle(.dsStacked)
.dsCard()
```
See [ios.md](ios.md).

### Related
[Card](#card) · [List Section (iOS)](#list-section-ios)

## Timeline

An ordered list of moments on a vertical line: experience, milestones, release history. Figma: page `Timeline` (node `310:2`), component set `Timeline` (node `310:61`; Size: Medium, Large) with nested `_Timeline Item/Medium` and `_Timeline Item/Large` (nodes `310:3`, `310:8`). Shared: the same component on web and iOS (SwiftUI has no timeline, so iOS has a small custom view; see [ios.md](ios.md)).

### When to use
- To show steps or moments in order: a work history, project milestones, a release history.
- With a fill to show progress through the moments, or how far someone has scrolled.
- Not for steps someone must complete now (use a stepper or a form), or for unrelated items (use a list).

### Anatomy
1. Line, with an optional fill from the top
2. Marker: a ring on the line, one per item, filled once the fill passes it
3. Label (optional, such as a date)
4. Title
5. Description (optional)

### Properties
| Property | Values | Notes |
|---|---|---|
| Size | Medium (default), Large | Medium for milestones in a page; Large for an experience section |
| Show fill | boolean, default on | The line fills in `action/primary` from the top. Figma shows it to the third marker as an example; code sets how far. Web: `progress` from 0 to 1, or set `--timeline-progress` yourself, for example from scroll. iOS: `fill: .none`, `.full` or `.scroll` |
| Medium Timeline | slot | The items when Size is Medium: `_Timeline Item/Medium` instances |
| Large Timeline | slot | The items when Size is Large: `_Timeline Item/Large` instances |

`_Timeline Item/Medium` and `_Timeline Item/Large`:

| Property | Values | Notes |
|---|---|---|
| Label | text | Optional line above the title, such as a date |
| Title | text | |
| Description | text | |
| Show label | boolean, default on | |
| Show description | boolean, default on | |
| Show filled marker | boolean, default off | The ring becomes a solid `action/primary` dot, the colour of the fill. In Figma, select an item inside the timeline and turn it on for each item the fill reaches. In code it follows the fill: a marker fills once the fill is past its centre (web and iOS) |

### Layout
| Part | Medium | Large |
|---|---|---|
| Label | `Caption 1/Emphasized` | same |
| Title | `Body 1/Regular` | `Title 3/Emphasized` |
| Description | `Body 2/Regular` | `Body 1/Regular` |
| Between label, title and description | 4 (`spacing/50`) | 4 |
| Between items | 24 (`spacing/300`) | 32 (`space/gap/section`) |

- Marker: a 12 circle (`size/icon/xs`), centred on the first line of its item (the label, or the title when there is no label), with a 2 ring (`border/width/focus`). Filled, a solid 12 dot covers the ring. It stays a circle in every brand.
- Line: 2 wide (`border/width/focus`), rounded ends, centred under the markers, from the first marker to 8 above the bottom of the list (`spacing/100`). In Figma it starts 8 from the top, behind the first marker in every case.
- Text starts 32 from the start of the line (`spacing/400`).

### Color tokens
| Part | Token |
|---|---|
| Label | `foreground/brand` |
| Title | `foreground/primary` |
| Description | `foreground/secondary` |
| Marker | fill `background/primary`, ring `border/brand` |
| Marker, filled | `action/primary` (4.6:1 or better against `background/primary` and `background/secondary` in all eight modes) |
| Line | `border/primary` |
| Fill | `action/primary` |

### Do
- Order items the way people read them: newest first for a work history, oldest first for milestones.
- Keep titles to one line where you can; put the detail in the description.
- Use the same Size for every timeline on a page.

### Don't
- Don't make markers interactive: the timeline is display only. Put links in the text.
- Don't use the fill for anything that isn't progress.
- Don't change the marker shape per brand.

### Accessibility
- Web: an ordered list (`<ol>`), so screen readers announce the number of moments and each position. The line, markers and fill are decorative (`aria-hidden`).
- iOS: each item reads as one element (label, title and description); the line and markers are hidden from VoiceOver.
- The scroll fill is motion: with Reduce Motion, iOS shows it full. On web, the page decides how `--timeline-progress` moves and should respect `prefers-reduced-motion`.
- A filled marker is solid, not only recoloured, so the state does not rely on colour. It fades in over 0.2 s; with Reduce Motion (`prefers-reduced-motion` on web) it appears at once.
- Text scales with the type styles (Dynamic Type on iOS), and the marker stays centred on the first line.

### Code mapping
Source: `web/src/components/Timeline`.
```tsx
import { Timeline } from '@yuanhhou/ds'

<Timeline
  size="large"
  items={[
    { title: 'Senior Designer', description: 'Company A · 2024 to present' },
    { title: 'Designer', description: 'Company B · 2021 to 2024' },
  ]}
/>

<Timeline progress={0.6} items={[{ label: 'Jan 2026', title: 'Kick-off and research' }, …]} />
```
`size` is `medium` or `large`; items have `label`, `title`, `description` and an optional `key`. `progress` (0 to 1) draws the fill, and each marker the fill has passed fills too; leave it out for no fill. To drive it from scroll, leave out `progress` and set `--timeline-progress` on the list or a parent, for example from a motion value.

iOS:
```swift
DSTimeline([
    DSTimelineItem("Senior Designer", description: "Company A · 2024 to present"),
    DSTimelineItem("Designer", description: "Company B · 2021 to 2024"),
], size: .large, fill: .scroll)
```
`DSTimelineItem` takes localized keys, or `Text` for the title, label and description. `fill: .scroll` grows the fill as the list scrolls: it reaches an item when the item is about two thirds of the way up the scroll view, and that item's marker fills. See [ios.md](ios.md).

### Related
[Description List](#description-list) · [Card](#card)

## Video Player

A film with named chapters: Play, sound, and a line for each chapter that fills as it plays and jumps when pressed. Figma: page `Video Player`, component sets `Video Player (Web)` (node `498:645`, 10 variants) and `_Video Chapter (Web)` (node `498:132`, 6 variants). **Web only.** On iOS use AVKit's native `VideoPlayer` ([iOS](#ios-video-player)).

**Native first:** the browser has a player, `<video controls>`, but no way to name moments in it, and it cannot show a film with no background. This one is built on the native `<video>` for those two jobs. For any other film, use `<video controls>`.

### When to use
- To show how something works or moves, in steps that are worth a name: a product demo, a feature, a process.
- Not for a film with no steps to name: the browser's own `<video controls>` does that, with full screen and captions built in.
- Not for a picture that does not move (use an image), or for decoration behind text.

### Anatomy
1. Film: the picture, with its poster under it until it has loaded
2. Play: a Small Secondary [Icon Button](#icon-button): Play, Pause, or Replay after the end. While the film loads, a ring turns in it
3. Sound (optional): the same button, for a film with sound
4. Chapters: a line and a name each. The line fills as the film plays
5. Error: shown under the controls when the film did not load
6. Caption (optional)

### Properties
| Property | Values | Notes |
|---|---|---|
| State | Paused (default), Playing, Ended, Loading, Error | What the player is doing. Code sets it by itself |
| On color | False (default), True | True on a colored section: the buttons, lines and text take the section's own text color |
| Film | slot | A frame of the film. Resize it to the film's own ratio |
| Chapters | slot | 2 to 6 `_Video Chapter (Web)` instances |
| Show sound | boolean, default off | Only for a film with sound. It starts muted |
| Show caption | boolean, default off | |
| Caption | text | One line under the controls |

`_Video Chapter (Web)`:

| Property | Values | Notes |
|---|---|---|
| Progress | Upcoming (default), Current, Played | One Current at a time. After the end, all are Played |
| On color | False (default), True | The same as the player's |
| Label | text | One to three words |

### Layout
| Part | Value / token |
|---|---|
| Film | the film's own ratio, 16:9 by default; radius `radius/card` (follows the brand; none for a see-through film) |
| Between the film, controls and caption | 12 (`spacing/md`) |
| Beside the controls and the caption | 8 (`spacing/sm`) |
| Play and Sound | 32 (`size/control/sm`), icon Medium (20), 12 apart (`spacing/md`); each takes presses in 44 |
| Chapter | at least 44 high; line 6 high, radius `radius/full`, 12 from the top (`spacing/md`); name `Caption 1/Emphasized`, 8 under the line (`spacing/sm`); 4 between chapters (`spacing/xs`) |
| Chapter width | its share of the film's length, never narrower than its longest word |
| Narrower than 480 | the chapters take a row of their own under the buttons |
| Caption, error | `Body 2/Regular` |

An app can set three CSS variables on the player or around it: `--video-player-radius` (0 where the film runs from edge to edge), `--video-player-background` (behind the film while it loads) and `--video-player-inset` (beside the controls and the caption).

### Color tokens
| Part | Token |
|---|---|
| Behind the film while it loads | `background/secondary` |
| Play and Sound | `foreground/brand` and `border/brand`, as Secondary Icon Buttons |
| Chapter line, played | `action/primary` |
| Chapter line, still to play | the same color at 28% |
| Current chapter's name | `foreground/primary` |
| Other chapters' names, caption | `foreground/secondary` |
| Error | `foreground/error` |
| On color | everything takes the section's own text color: `color/section/foreground` in Figma, `currentColor` in code |

### Do
- Name 2 to 6 chapters with one to three words each ("Design", "Build", "Check").
- Give each chapter a `still`, a moment where its picture has settled, so a jump while paused never lands between two pictures.
- Give it a `poster`, the film's first frame, so the place is never empty.
- Keep it about as wide as the text beside it on a computer, and edge to edge on a phone (`--video-player-radius: 0`).
- On a colored section, turn `On color` on.

### Don't
- Don't play sound by itself; the film starts muted, with a button for the sound.
- Don't say something only in the film; the text beside it says it too.
- Don't put a card or a black background around a film that has its own.
- Don't build a player on iOS; use `VideoPlayer` from AVKit.

### Accessibility
- The film is one picture (`role="img"`) with a description of what happens in it (`alt`), since some screen readers pass over a video without its own controls.
- With more than one film on a page, give each a `name`. It names the player and follows the name of each control ("Play the video: Tokens"), so they can be told apart in a list of buttons.
- Play, sound and every chapter are native buttons with a name, reached with Tab, in a target of 44 px. The current chapter has `aria-current="step"`.
- Anything that moves for more than 5 seconds can be paused: Play is always there, and a film that was paused stays paused.
- With reduced motion it does not play by itself; it rests on its poster or on `restAt`. Pressing Play still plays it.
- Loading and a film that did not load are read out (`role="status"`). The error has an icon and says how to try again.
- A film with speech needs captions: pass `<track kind="captions" default>` in `tracks`. `default` shows them, since the player has no captions button.
- Forced colours: the chapter lines are drawn in system colours (`CanvasText` and `Highlight`).

### Code mapping
Source: `web/src/components/VideoPlayer`.
```tsx
import { VideoPlayer } from '@yuanhhou/ds'

<VideoPlayer
  src="/demo.mp4"
  poster="/demo.jpg"
  alt="A button is drawn in Figma, built in code and checked on a phone."
  name="From design to phone"
  autoPlay
  chapters={[
    { label: 'Design', start: 0, still: 1.8 },
    { label: 'Build', start: 3.4, still: 4.5 },
    { label: 'Check', start: 5.8, still: 8 },
  ]}
  labels={{
    play: 'Play the video',
    pause: 'Pause the video',
    replay: 'Replay the video',
    mute: 'Turn sound off',
    unmute: 'Turn sound on',
    chapters: 'Jump to a moment in the video',
    video: 'video',
    loading: 'The video is loading',
    error: 'The video didn’t load. Press Play to try again.',
  }}
/>
```
- **When it loads.** The poster loads within two screens of the page's window, the film within one, and a film that does not play by itself only when Play or a chapter is pressed. The controls work while it loads.
- **Playing.** `autoPlay` plays it muted while at least half of it is on screen, and pauses it when it leaves. `loop` starts it again at the end; without it the film rests on its last frame and Play becomes Replay. With reduced motion it does not play by itself: it shows the moment `restAt`, or its poster. `reduceMotion` is for an app with a motion setting of its own.
- **`src` and `poster`** are addresses, or functions that return a promise of one: to decrypt a film, or to keep it in memory. Keep the function the same between renders; it gets `retry: true` after a film that did not load. A new `src` (the Light or Dark cut) carries on from the same moment.
- **Jumping needs a server that answers Range requests** (status 206). Some static hosts answer with the whole file, and the browser then starts again from 0. There, give `src` a function that downloads the film and returns `URL.createObjectURL(blob)`.
- **`transparent`** shows a film with no background, since no video format with transparency plays in every browser. The file holds the picture on black, and its matte (white where the picture is solid) below it or on its right, so it is twice as high or twice as wide as `ratio`. WebGL joins the two, in code that loads only for such a film. Without WebGL the film shows on black.
- **iPhones** open H.264 up to level 5.1 and 4096 × 2304. A larger file stays on its poster there, so a big see-through film goes side by side.

### iOS: Video Player
Apple has a native player, so there is no DS one on iOS (hard rule: native first), and no copy of it in Figma: `VideoPlayer` from AVKit, which brings full screen, AirPlay, Picture in Picture, captions and VoiceOver. To name chapters, list them under it as buttons that call `player.seek(to:)`:
```swift
import AVKit

VideoPlayer(player: player)
    .aspectRatio(16 / 9, contentMode: .fit)
    .accessibilityLabel("The same screen in four themes")
```
Shown in the app under iOS System > Content > Video.

### Related
[Icon Button](#icon-button) · [Image Card](#image-card) · [Segmented Control](#segmented-control)
