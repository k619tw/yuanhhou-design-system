import SwiftUI
import UIKit

/// The brand as a UIKit trait, bridged to the SwiftUI environment value `\.dsTheme`, so UIKit sees a theme switch the
/// way it sees a Light or Dark switch. `.dsTheme(_:)` sets the environment value; SwiftUI passes it on to the UIKit
/// views it hosts (list rows, navigation bars, menus), and because the trait affects colour appearance UIKit redraws
/// their dynamic colours (``DSColor/uiColor``) itself. Before 2.0 an app had to rebuild its views with `.id(theme)`.
///
/// `nil` until a SwiftUI `.dsTheme(_:)` (or a UIKit trait override) sets it.
nonisolated struct DSThemeTrait: UITraitDefinition {
    static let defaultValue: DSTheme? = nil
    static let affectsColorAppearance = true
    static let name = "DSTheme"
    static let identifier = "com.yuanhhou.ds.theme"
}

public nonisolated extension UITraitCollection {
    /// The design-system brand, when `.dsTheme(_:)` or a trait override has set one.
    var dsTheme: DSTheme? { self[DSThemeTrait.self] }
}

public nonisolated extension UIMutableTraits {
    /// The design-system brand. Set it in `traitOverrides` to theme a UIKit screen.
    var dsTheme: DSTheme? {
        get { self[DSThemeTrait.self] }
        set { self[DSThemeTrait.self] = newValue }
    }
}

nonisolated struct DSThemeKey: EnvironmentKey {
    static let defaultValue = DSTheme.default
}

nonisolated extension DSThemeKey: UITraitBridgedEnvironmentKey {
    static func read(from traitCollection: UITraitCollection) -> DSTheme {
        traitCollection.dsTheme ?? .default
    }

    static func write(to mutableTraits: inout any UIMutableTraits, value: DSTheme) {
        mutableTraits.dsTheme = value
    }
}

public nonisolated extension EnvironmentValues {
    /// The design-system brand. Set it once at the root with ``SwiftUI/View/dsTheme(_:)``.
    var dsTheme: DSTheme {
        get { self[DSThemeKey.self] }
        set { self[DSThemeKey.self] = newValue }
    }
}
