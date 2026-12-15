import SwiftUI

public extension View {
    /// Figma `Text Field (iOS)`: the native `TextField` in a `Form` or `List` row, styled with tokens.
    /// This is the default on iOS. Put helper and error text in the section footer.
    ///
    ///     Section {
    ///         TextField("Email", text: $email, prompt: Text("name@company.com"))
    ///             .accessibilityLabel(Text("Email"))
    ///             .dsTextField()
    ///     } footer: {
    ///         Text("Enter an email like name@company.com").dsTextFieldFooter(isError: true)
    ///     }
    ///
    /// Give every field an `accessibilityLabel`: SwiftUI shows the title as the placeholder but does not make it the
    /// label, so once a field has text VoiceOver no longer says what it is.
    ///
    /// The cursor uses the app tint (`action/primary`, set once with `.dsTheme(_:)`).
    /// Pass the message as `error` for the Figma Error state: the value in `foreground/error`, the row separator in
    /// `border/error`, and the message read by VoiceOver with the field (the footer is a separate element). Show the
    /// same message in the footer, so it is not shown by color alone. Disabled wins over error.
    ///
    ///     TextField("Email", text: $email).accessibilityLabel(Text("Email")).dsTextField(error: emailError)
    ///
    /// An error that appears is not announced by itself. On submit, move VoiceOver to the first field with an error
    /// (`@AccessibilityFocusState`), or post `AccessibilityNotification.Announcement`.
    func dsTextField(error: LocalizedStringKey? = nil) -> some View {
        modifier(DSTextFieldRowStyle(error: error))
    }
}

private struct DSTextFieldRowStyle: ViewModifier {
    let error: LocalizedStringKey?
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dsTheme) private var theme

    func body(content: Content) -> some View {
        let isError = error != nil
        content
            .font(.ds(.body1))
            .foregroundStyle(valueColor(isError: isError))
            // The separator is drawn by UIKit: a dynamic color follows a theme or Light and Dark switch.
            .listRowSeparatorTint(isError ? Color(uiColor: DSColor.borderError.uiColor(fallback: theme)) : nil)
            .accessibilityHint(error.map { Text($0) } ?? Text(verbatim: ""))
    }

    private func valueColor(isError: Bool) -> DSColor {
        if !isEnabled { return .foregroundDisabled }
        return isError ? .foregroundError : .foregroundPrimary
    }
}

public extension Text {
    /// Section footer under a `.dsTextField()` row: Caption 1 in `foreground/secondary`, or `foreground/error`.
    func dsTextFieldFooter(isError: Bool = false) -> some View {
        let color = isError ? DSColor.foregroundError : DSColor.foregroundSecondary
        // Localized text auto-links emails and URLs; tint them like the rest of the footer.
        return font(.ds(.caption1))
            .foregroundStyle(color)
            .tint(color)
    }
}
