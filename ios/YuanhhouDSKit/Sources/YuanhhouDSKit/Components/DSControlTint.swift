import SwiftUI
import UIKit

extension View {
    /// Tints native controls (Toggle, Slider, Picker, text cursor, disclosure group) with the design-system
    /// action color. iOS uses the native controls as they are; only the tint comes from the design system.
    /// Applied by `.dsTheme(_:)`.
    func dsControlTint() -> some View {
        modifier(DSControlTintModifier())
    }
}

/// `action/primary` as a dynamic color. UIKit-backed controls (the value of a menu `Picker` in a list row) keep the
/// tint they were created with and ignore a new SwiftUI tint; a dynamic color is re-resolved by UIKit itself when
/// the traits change: Light or Dark, and the brand (``DSThemeTrait``, which affects colour appearance). The current
/// brand is the fallback for SwiftUI's own controls, whose traits may not carry it.
private struct DSControlTintModifier: ViewModifier {
    @Environment(\.dsTheme) private var theme

    func body(content: Content) -> some View {
        content.tint(Color(uiColor: DSColor.actionPrimary.uiColor(fallback: theme)))
    }
}
