import SwiftUI
import UIKit

/// A semantic color token from the Figma Tokens library (`02 Semantics`).
///
/// `DSColor` is a `ShapeStyle`, so it resolves itself against the current ``DSTheme`` and color scheme:
/// `.foregroundStyle(DSColor.foregroundPrimary)`, `.background(DSColor.backgroundPrimary)`,
/// `.fill(DSColor.backgroundBrandPrimary)`. Native controls get their tint from ``SwiftUI/View/dsTheme(_:)``,
/// not from `.tint(DSColor…)`. For UIKit, ``uiColor`` is a dynamic color. The token values live in
/// `DSColor+Tokens.swift`.
public nonisolated struct DSColor: ShapeStyle, Hashable, Sendable, Identifiable {
    /// Figma variable name, for example `color/background/brand/primary`.
    public let name: String
    public let light: String
    public let dark: String
    public let evaLight: String
    public let evaDark: String
    public let cedarLight: String
    public let cedarDark: String
    public let monoLight: String
    public let monoDark: String
    /// The eight values parsed once, when the token is first used, so resolving a color never parses hex.
    private let values: [DSColorValue]

    public var id: String { name }

    /// `monoLight` and `monoDark` default to `light` and `dark`, so tokens made before Mono (2.1.0) still compile.
    public init(
        _ name: String, light: String, dark: String, evaLight: String, evaDark: String,
        cedarLight: String, cedarDark: String, monoLight: String? = nil, monoDark: String? = nil
    ) {
        self.name = name
        self.light = light
        self.dark = dark
        self.evaLight = evaLight
        self.evaDark = evaDark
        self.cedarLight = cedarLight
        self.cedarDark = cedarDark
        self.monoLight = monoLight ?? light
        self.monoDark = monoDark ?? dark
        values = [light, dark, evaLight, evaDark, cedarLight, cedarDark, self.monoLight, self.monoDark]
            .map(DSColorValue.init(hex:))
    }

    public func resolve(in environment: EnvironmentValues) -> Color {
        color(for: environment.dsTheme.mode(for: environment.colorScheme))
    }

    /// Hex string (`RRGGBB` or `RRGGBBAA`) for one Figma mode.
    public func hex(for mode: DSThemeMode) -> String {
        switch mode {
        case .light: light
        case .dark: dark
        case .evaLight: evaLight
        case .evaDark: evaDark
        case .cedarLight: cedarLight
        case .cedarDark: cedarDark
        case .monoLight: monoLight
        case .monoDark: monoDark
        }
    }

    public func color(for mode: DSThemeMode) -> Color {
        values[mode.index].color
    }

    /// The token as a dynamic `UIColor` for UIKit: it resolves against the trait collection's brand
    /// (``UIKit/UITraitCollection/dsTheme``, set by `.dsTheme(_:)`) and its Light or Dark style, so UIKit redraws it
    /// on a theme switch as it does on a Light or Dark switch. Without a brand in the traits it uses the Default brand.
    public var uiColor: UIColor { uiColor(fallback: .default) }

    /// ``uiColor``, with the brand to use where the traits carry none.
    func uiColor(fallback theme: DSTheme) -> UIColor {
        let values = values
        return UIColor { traits in
            let mode = (traits.dsTheme ?? theme).mode(for: traits.userInterfaceStyle == .dark ? .dark : .light)
            return values[mode.index].uiColor
        }
    }
}

/// One parsed token value: sRGB components from `RRGGBB` or `RRGGBBAA`.
nonisolated struct DSColorValue: Hashable, Sendable {
    let red: Double
    let green: Double
    let blue: Double
    let opacity: Double

    /// Internal: apps use tokens, never hex values.
    init(hex: String) {
        guard hex.count == 6 || hex.count == 8, let value = UInt64(hex, radix: 16) else {
            assertionFailure("Invalid token hex: \(hex)")
            (red, green, blue, opacity) = (0, 0, 0, 0)
            return
        }
        let hasAlpha = hex.count == 8
        red = Double((value >> (hasAlpha ? 24 : 16)) & 0xFF) / 255
        green = Double((value >> (hasAlpha ? 16 : 8)) & 0xFF) / 255
        blue = Double((value >> (hasAlpha ? 8 : 0)) & 0xFF) / 255
        opacity = hasAlpha ? Double(value & 0xFF) / 255 : 1
    }

    var color: Color { Color(.sRGB, red: red, green: green, blue: blue, opacity: opacity) }
    var uiColor: UIColor { UIColor(red: red, green: green, blue: blue, alpha: opacity) }
}

nonisolated extension DSThemeMode {
    /// Position in `allCases`, the order of ``DSColor``'s values.
    var index: Int {
        switch self {
        case .light: 0
        case .dark: 1
        case .evaLight: 2
        case .evaDark: 3
        case .cedarLight: 4
        case .cedarDark: 5
        case .monoLight: 6
        case .monoDark: 7
        }
    }
}

nonisolated extension Color {
    /// Creates a color from `RRGGBB` or `RRGGBBAA`. Internal: apps use tokens, never hex values.
    init(dsHex hex: String) {
        self = DSColorValue(hex: hex).color
    }
}
