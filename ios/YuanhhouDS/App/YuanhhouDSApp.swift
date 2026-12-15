// xcode: set sdk=iOS

import SwiftUI
import YuanhhouDSKit

@main
struct YuanhhouDSApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
    }
}

private enum HomeRoute: String, Hashable {
    case system, designSystem = "ds"
}

/// Home screen: one row for Apple's own components, one for the design system built on top of
/// them, and the app-wide settings (language, theme, density).
struct RootView: View {
    @AppStorage("app.language") private var language: AppLanguage = .system
    @AppStorage("ds.theme") private var theme: DSTheme = .default
    @AppStorage("ds.appearance") private var appearance: DSAppearance = .system
    @AppStorage("ds.density") private var density: DSDensity = .system
    @State private var path: [HomeRoute] = []
    /// The device's own settings. RootView sits above the overrides applied below, so these are not affected by them.
    @Environment(\.dynamicTypeSize) private var deviceTextSize
    @Environment(\.locale) private var deviceLocale

    /// "System" is the choice that follows the device, so say what the device currently gives.
    /// The size name is a `Text`, so it is translated with the in-app language like the rest of the row.
    private var systemDensityLabel: LocalizedStringKey {
        let size: Text
        switch deviceTextSize {
        case .xSmall: size = Text("Extra small")
        case .small: size = Text("Small")
        case .medium: size = Text("Medium")
        case .large: size = Text("Large")
        case .xLarge: size = Text("Extra large")
        case .xxLarge: size = Text("Extra extra large")
        case .xxxLarge: size = Text("Extra extra extra large")
        default: size = Text("Accessibility")
        }
        return "System (\(size))"
    }

    private var systemLanguageLabel: LocalizedStringKey {
        let name = deviceLocale.language.languageCode?.identifier == "ja" ? "日本語" : "English"
        return "System (\(name))"
    }

    var body: some View {
        NavigationStack(path: $path) {
            List {
                Section {
                    NavigationLink(value: HomeRoute.system) {
                        HomeRow(title: "iOS System", subtitle: "Apple's built-in components", systemImage: "iphone")
                    }
                    NavigationLink(value: HomeRoute.designSystem) {
                        HomeRow(title: "yuanhhou - DS", subtitle: "Design system components and tokens", systemImage: "paintpalette")
                    }
                }
                .dsListRowBackground()

                Section {
                    Picker(selection: $language) {
                        ForEach(AppLanguage.allCases) { Text($0 == .system ? systemLanguageLabel : $0.displayName).tag($0) }
                    } label: {
                        Label("Language", systemImage: "globe")
                    }
                    Picker(selection: $theme) {
                        ForEach(DSTheme.allCases) { $0.label.tag($0) }
                    } label: {
                        Label("Theme", systemImage: "paintbrush")
                    }
                    Picker(selection: $appearance) {
                        ForEach(DSAppearance.allCases) { $0.label.tag($0) }
                    } label: {
                        Label("Appearance", systemImage: "circle.lefthalf.filled")
                    }
                    Picker(selection: $density) {
                        ForEach(DSDensity.allCases) { ($0 == .system ? Text(systemDensityLabel) : $0.label).tag($0) }
                    } label: {
                        Label("Density", systemImage: "textformat.size")
                    }
                } header: {
                    Text("Settings")
                } footer: {
                    Text("Theme, appearance and density apply to the whole app. Every theme has a Light and a Dark mode. System follows your device (appearance, text size or language); the other options override it. Language can also be set in Settings > yuanhhou DS > Language.")
                }
                .dsListRowBackground()
            }
            .dsListBackground()
            .navigationTitle("Home")
            .navigationDestination(for: HomeRoute.self) { route in
                switch route {
                case .system: SystemCatalogView()
                case .designSystem: DesignSystemCatalogView()
                }
            }
        }
        // Navigation bar titles are drawn by UIKit and do not re-resolve when only the locale changes, so rebuild the
        // stack on a language switch (it returns to Home, where the pickers are). A theme or appearance switch redraws
        // in place: the theme reaches UIKit as a trait (DSThemeTrait in the package), like Light and Dark.
        .id(language.rawValue)
        .appLanguage(language)
        // Inside the theme environment, so the tint resolves for the chosen theme.
        .dsTheme(theme)
        // Setting the window's color scheme (not just the content's) keeps the navigation bar,
        // title and native controls in step with the theme.
        .preferredColorScheme(appearance.colorScheme)
        .dsDensity(density)
        #if DEBUG
        .onAppear(perform: openDebugStartRoute)
        #endif
    }

    #if DEBUG
    /// Debug builds only: launch with `-startRoute ds` or `-startRoute system` to open that screen
    /// directly, and `-switchThemeTo eva` to switch the theme after launch (used to check screens from the command line).
    private func openDebugStartRoute() {
        if let raw = UserDefaults.standard.string(forKey: "startRoute"), let route = HomeRoute(rawValue: raw) {
            path = [route]
        }
        // `-switchThemeTo eva` (or `system`, `heritageLuxury`): switches the theme two seconds after launch, to check
        // from the command line that a switch redraws the open screen in place.
        if let raw = UserDefaults.standard.string(forKey: "switchThemeTo"), let target = DSTheme(rawValue: raw) {
            Task {
                try? await Task.sleep(for: .seconds(2))
                theme = target
            }
        }
    }
    #endif
}

private struct HomeRow: View {
    let title: LocalizedStringKey
    let subtitle: LocalizedStringKey
    let systemImage: String

    var body: some View {
        Label {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .foregroundStyle(DSColor.foregroundPrimary)
                Text(subtitle)
                    .font(.subheadline)
                    .foregroundStyle(DSColor.foregroundSecondary)
            }
        } icon: {
            Image(systemName: systemImage)
                .foregroundStyle(DSColor.foregroundBrand)
        }
        .padding(.vertical, 4)
    }
}

extension View {
    /// List page in `background/grouped-primary`, like `systemGroupedBackground`, using the current theme.
    func dsListBackground() -> some View {
        scrollContentBackground(.hidden)
            .background(DSColor.backgroundGroupedPrimary)
    }

    /// Rows in `background/grouped-secondary`, like `secondarySystemGroupedBackground`. Apply to each `Section` of a
    /// themed list.
    func dsListRowBackground() -> some View {
        listRowBackground(Rectangle().fill(DSColor.backgroundGroupedSecondary))
    }
}

#Preview {
    RootView()
}
