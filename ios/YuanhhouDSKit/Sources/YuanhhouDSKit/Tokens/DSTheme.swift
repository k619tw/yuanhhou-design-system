import SwiftUI

/// The eight Figma color modes of the Tokens library: each brand in Light and Dark.
public nonisolated enum DSThemeMode: String, CaseIterable, Sendable {
    case light, dark, evaLight, evaDark, cedarLight, cedarDark, monoLight, monoDark

    @available(*, deprecated, renamed: "cedarLight")
    public static let heritageLuxuryLight = DSThemeMode.cedarLight
    @available(*, deprecated, renamed: "cedarDark")
    public static let heritageLuxuryDark = DSThemeMode.cedarDark
}

/// Which brand palette a view tree uses. Every brand has a Light and a Dark mode and follows the
/// color scheme (the device appearance, as the HIG asks, unless ``DSAppearance`` overrides it).
public nonisolated enum DSTheme: String, CaseIterable, Identifiable, Sendable {
    // The raw value stays "system" so settings saved by earlier versions still load.
    case `default` = "system"
    case eva
    // The raw value stays "heritageLuxury" so settings saved before the rename still load.
    case cedar = "heritageLuxury"
    /// Near-black on white in Light, near-white on black in Dark. On web it also sets Atkinson Hyperlegible Next;
    /// iOS keeps the system font, as in every brand.
    case mono

    /// The Default brand was named `.system`, which read like the device setting.
    @available(*, deprecated, renamed: "default")
    public static let system = DSTheme.default

    /// Cedar was named Heritage Luxury before 0.7.0.
    @available(*, deprecated, renamed: "cedar")
    public static let heritageLuxury = DSTheme.cedar

    public var id: String { rawValue }

    /// Localized name from the package catalog.
    public var label: Text { Text(LocalizedStringKey(title), bundle: .module) }

    /// English name, stable across languages. Show ``label`` to people.
    public var title: String {
        switch self {
        case .default: "Default"
        case .eva: "EVA"
        case .cedar: "Cedar"
        case .mono: "Mono"
        }
    }

    public func mode(for colorScheme: ColorScheme) -> DSThemeMode {
        let dark = colorScheme == .dark
        switch self {
        case .default: return dark ? .dark : .light
        case .eva: return dark ? .evaDark : .evaLight
        case .cedar: return dark ? .cedarDark : .cedarLight
        case .mono: return dark ? .monoDark : .monoLight
        }
    }
}

/// Light or Dark for the whole app. `.system` follows the device; the others preview one mode.
public nonisolated enum DSAppearance: String, CaseIterable, Identifiable, Sendable {
    case system, light, dark

    public var id: String { rawValue }

    /// Localized name from the package catalog.
    public var label: Text { Text(LocalizedStringKey(title), bundle: .module) }

    /// English name, stable across languages. Show ``label`` to people.
    public var title: String {
        switch self {
        case .system: "System"
        case .light: "Light"
        case .dark: "Dark"
        }
    }

    public var colorScheme: ColorScheme? {
        switch self {
        case .system: nil
        case .light: .light
        case .dark: .dark
        }
    }
}

/// Figma `Typography` density mode, mapped to Apple's Dynamic Type sizes
/// (Compact = Medium, Default = Large, Loose = xLarge). `.system` keeps the user's setting.
public nonisolated enum DSDensity: String, CaseIterable, Identifiable, Sendable {
    case system, compact, standard, loose

    public var id: String { rawValue }

    /// Localized name from the package catalog.
    public var label: Text { Text(LocalizedStringKey(title), bundle: .module) }

    /// English name, stable across languages. Show ``label`` to people.
    public var title: String {
        switch self {
        case .system: "System"
        case .compact: "Compact"
        case .standard: "Default (Large)"
        case .loose: "Loose"
        }
    }

    public var dynamicTypeSize: DynamicTypeSize? {
        switch self {
        case .system: nil
        case .compact: .medium
        case .standard: .large
        case .loose: .xLarge
        }
    }
}

public extension View {
    /// Applies a design-system brand palette to this view tree and tints its native controls with
    /// `action/primary`. Light or Dark comes from the color scheme. Call it once, at the root of the app. Switching it
    /// redraws everything in place, UIKit-backed rows and bars included (see `DSThemeTrait`): no `.id` rebuild needed.
    func dsTheme(_ theme: DSTheme) -> some View {
        dsControlTint().environment(\.dsTheme, theme)
    }

    /// Previews a typography density. Production screens should leave Dynamic Type to the user.
    @ViewBuilder
    func dsDensity(_ density: DSDensity) -> some View {
        if let size = density.dynamicTypeSize {
            dynamicTypeSize(size)
        } else {
            self
        }
    }
}
