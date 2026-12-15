import SwiftUI
import Testing
import UIKit
@testable import YuanhhouDSKit

/// The brand reaches UIKit as a trait (2.0), so UIKit-backed rows and bars redraw on a theme switch without the app
/// rebuilding its views.
@MainActor @Suite struct ThemeTraitTests {
    private func traits(_ theme: DSTheme?, _ style: UIUserInterfaceStyle) -> UITraitCollection {
        UITraitCollection { traits in
            traits.dsTheme = theme
            traits.userInterfaceStyle = style
        }
    }

    private func hex(_ color: UIColor) -> String {
        var (r, g, b, a): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
        color.getRed(&r, green: &g, blue: &b, alpha: &a)
        let byte = { (v: CGFloat) in String(format: "%02X", Int((v * 255).rounded())) }
        return byte(r) + byte(g) + byte(b) + (a < 1 ? byte(a) : "")
    }

    @Test func uiColorFollowsTheBrandAndStyleInTheTraits() {
        let token = DSColor.actionPrimary
        for theme in DSTheme.allCases {
            for style in [UIUserInterfaceStyle.light, .dark] {
                let mode = theme.mode(for: style == .dark ? .dark : .light)
                #expect(hex(token.uiColor.resolvedColor(with: traits(theme, style))) == token.hex(for: mode), "\(theme) \(style.rawValue)")
            }
        }
    }

    @Test func uiColorUsesTheFallbackWhenTheTraitsHaveNoBrand() {
        let token = DSColor.actionPrimary
        #expect(hex(token.uiColor(fallback: .eva).resolvedColor(with: traits(nil, .dark))) == token.hex(for: .evaDark))
        #expect(hex(token.uiColor.resolvedColor(with: traits(nil, .light))) == token.hex(for: .light))
    }

    @Test func swiftUIResolvesTheSameValuesAsTheHexStrings() {
        for token in DSColor.all {
            for mode in DSThemeMode.allCases {
                #expect(token.color(for: mode) == Color(dsHex: token.hex(for: mode)), "\(token.name) \(mode)")
            }
        }
    }

    @Test func themeTraitAffectsColorAppearance() {
        #expect(DSThemeTrait.affectsColorAppearance)
    }

    /// `.dsTheme(_:)` in SwiftUI sets the trait on the UIKit views SwiftUI hosts.
    @Test func environmentThemeReachesHostedUIKitViews() {
        let probe = TraitProbe()
        let host = UIHostingController(rootView: ProbeView(probe: probe).dsTheme(.eva))
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 200, height: 200))
        window.rootViewController = host
        window.makeKeyAndVisible()
        host.view.layoutIfNeeded()
        #expect(probe.view?.traitCollection.dsTheme == .eva)
        window.isHidden = true
    }
}

@MainActor private final class TraitProbe {
    var view: UIView?
}

private struct ProbeView: UIViewRepresentable {
    let probe: TraitProbe

    func makeUIView(context: Context) -> UIView {
        let view = UIView()
        probe.view = view
        return view
    }

    func updateUIView(_ uiView: UIView, context: Context) {}
}

/// Button and Icon Button share one colour table; only Alert's fill differs.
@MainActor @Suite struct ButtonColorTests {
    @Test func alertFillDiffersOnlyForAlert() {
        for kind in DSButtonStyle.Kind.allCases where kind != .alert {
            let tinted = DSButtonColors(kind: kind, isEnabled: true, alertFill: .tinted)
            let solid = DSButtonColors(kind: kind, isEnabled: true, alertFill: .solid)
            #expect(tinted.foreground == solid.foreground, "\(kind)")
        }
        #expect(DSButtonColors(kind: .alert, isEnabled: true, alertFill: .tinted).foreground == .foregroundErrorOnSecondary)
        #expect(DSButtonColors(kind: .alert, isEnabled: true, alertFill: .solid).foreground == .foregroundErrorOnPrimary)
    }

    @Test func disabledFilledKindsUseTheOnDisabledForeground() {
        for kind in [DSButtonStyle.Kind.primary, .alert] {
            #expect(DSButtonColors(kind: kind, isEnabled: false, alertFill: .solid).foreground == .foregroundOnDisabled)
        }
        #expect(DSButtonColors(kind: .secondary, isEnabled: false, alertFill: .solid).foreground == .foregroundDisabled)
    }
}

/// Option enums are plain values: usable off the main actor (2.0).
@Test nonisolated func optionsAreUsableOffTheMainActor() async {
    let titles = await Task.detached {
        DSButtonStyle.Kind.allCases.map(\.title) + DSCardStyle.allCases.map(\.id) + DSImageCardSize.allCases.map(\.title)
    }.value
    #expect(titles.contains("Primary") && titles.contains("outlined") && titles.contains("Large"))
}
