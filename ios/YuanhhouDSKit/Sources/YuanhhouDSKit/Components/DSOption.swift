import SwiftUI

/// A component option, such as a Button `Kind` or a Card `Style`: a Figma variant value. Each has a stable English
/// ``title`` for code and logs, and a ``label`` translated from the package catalog to show people (a picker in a
/// settings screen, a catalog page). Options are plain values: `Sendable`, and usable off the main actor.
public nonisolated protocol DSOption: RawRepresentable, CaseIterable, Identifiable, Hashable, Sendable where RawValue == String {}

public nonisolated extension DSOption {
    var id: String { rawValue }
    /// English name, stable across languages. Show ``label`` to people.
    var title: String { rawValue.capitalized }
    /// Localized name from the package catalog.
    var label: Text { Text(LocalizedStringKey(title), bundle: .module) }
}
