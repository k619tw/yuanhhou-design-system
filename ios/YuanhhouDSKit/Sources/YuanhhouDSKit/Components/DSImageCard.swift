import SwiftUI

/// Image Card `Orientation`: Vertical = image on top, Horizontal = image leading.
public nonisolated enum DSImageCardOrientation: String, DSOption {
    case vertical, horizontal
}

/// Image Card `Style`: Elevated, Outlined and Filled are the Card styles (``DSCardStyle``); Plain has no container,
/// so the media takes the card corners and the text sits under it on the page.
public nonisolated enum DSImageCardStyle: String, DSOption {
    case elevated, outlined, filled, plain
}

/// Image Card `Size`: Medium (Headline title, Body 2 description, 16 padding) or Large (Title 2 title, Body 1
/// description, 24 padding), for a feature card such as a case study.
public nonisolated enum DSImageCardSize: String, DSOption {
    case medium, large
}

/// Figma `Image Card`: media, badges, title, description, then either actions or a link row.
///
/// - Actions: put real buttons in `actions`; the card itself is not a button.
/// - Link card: when the whole card opens something, give it a `link` (and an optional `note`, such as
///   `Text("Password needed")` with `noteIcon: .lock`) and wrap it in one `Button` or `NavigationLink` with
///   `.buttonStyle(.dsCard)`. The link row is display only, and VoiceOver reads the card as one element that starts
///   with the title, then the description, badges, link and note. The note icon is display only, so it is not read.
///   Don't put an `Image` inside the note `Text`: VoiceOver reads its symbol name.
/// - Horizontal cards stack like vertical ones at the accessibility text sizes, so the text keeps its width.
public struct DSImageCard<Media: View, Actions: View>: View {
    public typealias Orientation = DSImageCardOrientation
    public typealias Style = DSImageCardStyle
    public typealias Size = DSImageCardSize

    public var orientation: Orientation = .vertical
    public var style: Style = .elevated
    public var size: Size = .medium
    /// Width over height of the media when vertical. 16:9 by default.
    public var mediaAspectRatio: CGFloat = 16 / 9
    public let title: LocalizedStringKey
    public var description: LocalizedStringKey?
    /// The badge row (Figma `Badges` slot): any number of badges, wrapping.
    public var badges: [DSBadge] = []
    public var link: LocalizedStringKey?
    public var note: Text?
    /// A display-only icon before the note, such as `.lock`. VoiceOver reads the note text only.
    public var noteIcon: DSIcon?
    @ViewBuilder public var media: Media
    @ViewBuilder public var actions: Actions

    @Environment(\.dsShape) private var corners
    @Environment(\.dynamicTypeSize) private var typeSize

    public init(
        orientation: Orientation = .vertical,
        style: Style = .elevated,
        size: Size = .medium,
        mediaAspectRatio: CGFloat = 16 / 9,
        title: LocalizedStringKey,
        description: LocalizedStringKey? = nil,
        badges: [DSBadge] = [],
        link: LocalizedStringKey? = nil,
        note: Text? = nil,
        noteIcon: DSIcon? = nil,
        @ViewBuilder media: () -> Media,
        @ViewBuilder actions: () -> Actions
    ) {
        self.orientation = orientation
        self.style = style
        self.size = size
        self.mediaAspectRatio = mediaAspectRatio
        self.title = title
        self.description = description
        self.badges = badges
        self.link = link
        self.note = note
        self.noteIcon = noteIcon
        self.media = media()
        self.actions = actions()
    }

    public var body: some View {
        let shape = DSCornerShape(radius: corners.card)
        Group {
            if isStacked {
                VStack(alignment: .leading, spacing: 0) {
                    mediaArea
                        .aspectRatio(mediaAspectRatio, contentMode: .fit)
                    content
                }
                // Always as tall as its content: a parent that offers less height must not narrow the media.
                .fixedSize(horizontal: false, vertical: true)
            } else {
                HStack(alignment: .top, spacing: 0) {
                    mediaArea.frame(width: 120)
                    content
                }
                .fixedSize(horizontal: false, vertical: true)
            }
        }
        .modifier(ImageCardContainer(style: style, shape: shape))
        // A wrapping Button or NavigationLink highlights in the brand's corners.
        .contentShape(shape)
        .modifier(ImageCardAccessibility(label: link == nil ? nil : linkCardLabel))
    }

    /// Vertical, or Horizontal at an accessibility text size, where a 120 pt image would leave the text too narrow.
    private var isStacked: Bool {
        orientation == .vertical || typeSize.isAccessibilitySize
    }

    /// A link card reads as one element, title first (combining the children would read the badges first).
    private var linkCardLabel: Text {
        var parts = [Text(title)]
        if let description { parts.append(Text(description)) }
        parts += badges.map { Text($0.text) }
        if let link { parts.append(Text(link)) }
        if let note { parts.append(note) }
        return parts.dropFirst().reduce(parts[0]) { label, part in
            Text("\(label), \(part)", bundle: .module, comment: "Joins two parts of a VoiceOver label, such as an Image Card's title and description.")
        }
    }

    private var mediaArea: some View {
        Rectangle()
            .fill(DSColor.backgroundSecondary)
            .frame(maxWidth: isStacked ? .infinity : nil, maxHeight: .infinity)
            .overlay { media }
            // The media is the only part clipped: to the card corners it touches (all four for Plain). The rest of
            // the card is a filled shape, with no mask.
            .clipShape(mediaShape)
    }

    private var mediaShape: AnyShape {
        if style == .plain { return AnyShape(DSCornerShape(radius: corners.card)) }
        let r = corners.card
        return AnyShape(UnevenRoundedRectangle(
            topLeadingRadius: r,
            bottomLeadingRadius: isStacked ? 0 : r,
            bottomTrailingRadius: 0,
            topTrailingRadius: isStacked ? r : 0,
            style: .continuous
        ))
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: size == .large ? DSSpacing.lg : DSSpacing.sm) {
            if !badges.isEmpty {
                DSFlowLayout(spacing: DSSpacing.sm) {
                    // Badges are display only and hold no state, so their position is their identity.
                    ForEach(badges.indices, id: \.self) { badges[$0] }
                }
            }
            VStack(alignment: .leading, spacing: size == .large ? DSSpacing.md : DSSpacing.sm) {
                Text(title)
                    .dsTextStyle(size == .large ? .title2 : .headline, .emphasized)
                    .foregroundStyle(DSColor.foregroundPrimary)
                    // A heading at both sizes, as on web (h3), so the Headings rotor finds every card.
                    .accessibilityAddTraits(.isHeader)
                if let description {
                    Text(description)
                        .font(.ds(size == .large ? .body1 : .body2))
                        .foregroundStyle(DSColor.foregroundSecondary)
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            if let link {
                linkRow(link)
            } else {
                actions
            }
        }
        .padding(bodyPadding)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func linkRow(_ link: LocalizedStringKey) -> some View {
        DSFlowLayout(spacing: DSSpacing.lg, lineSpacing: DSSpacing.sm) {
            HStack(spacing: DSSpacing.xs) {
                Text(link).font(.ds(.body2, .emphasized))
                DSUtilityIcon(.chevronRight, size: .small)
            }
            .foregroundStyle(DSColor.actionPrimary)
            if let note {
                HStack(spacing: DSSpacing.xs) {
                    if let noteIcon { DSUtilityIcon(noteIcon, size: .small) }
                    note.font(.ds(.caption1))
                }
                .foregroundStyle(DSColor.foregroundSecondary)
            }
        }
    }

    private var bodyPadding: EdgeInsets {
        let inset = size == .large ? DSSpacing.xl : DSSpacing.lg
        guard style == .plain else { return EdgeInsets(top: inset, leading: inset, bottom: inset, trailing: inset) }
        // Plain: the text sits under (or beside) the media, with no other padding.
        return isStacked
            ? EdgeInsets(top: DSSpacing.lg, leading: 0, bottom: 0, trailing: 0)
            : EdgeInsets(top: 0, leading: DSSpacing.lg, bottom: 0, trailing: 0)
    }
}

public extension DSImageCard where Actions == EmptyView {
    /// Card without an actions row (Figma `Show actions` off), such as a link card.
    init(
        orientation: Orientation = .vertical,
        style: Style = .elevated,
        size: Size = .medium,
        mediaAspectRatio: CGFloat = 16 / 9,
        title: LocalizedStringKey,
        description: LocalizedStringKey? = nil,
        badges: [DSBadge] = [],
        link: LocalizedStringKey? = nil,
        note: Text? = nil,
        noteIcon: DSIcon? = nil,
        @ViewBuilder media: () -> Media
    ) {
        self.init(
            orientation: orientation, style: style, size: size, mediaAspectRatio: mediaAspectRatio, title: title,
            description: description, badges: badges, link: link, note: note, noteIcon: noteIcon, media: media
        ) { EmptyView() }
    }
}

/// The card container per style; the same fills, hairline and shadow as ``DSCardStyle``.
private struct ImageCardContainer: ViewModifier {
    let style: DSImageCardStyle
    let shape: DSCornerShape

    func body(content: Content) -> some View {
        if style == .plain {
            content
        } else {
            content
                .background {
                    // The surface is a filled shape, so the card needs no mask; the shadow is on the surface only.
                    shape.fill(style == .filled ? DSColor.backgroundSecondary : DSColor.backgroundPrimary)
                        .shadow(
                            color: style == .elevated ? DSShadow.small.color : .clear,
                            radius: DSShadow.small.radius, y: DSShadow.small.y
                        )
                }
                .overlay {
                    if style != .filled {
                        shape.strokeBorder(DSColor.borderPrimary, lineWidth: DSBorderWidth.thin)
                    }
                }
        }
    }
}

/// Without a link the card's parts are separate elements. With one, the card is one element with `label`.
private struct ImageCardAccessibility: ViewModifier {
    let label: Text?

    func body(content: Content) -> some View {
        if let label {
            content
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(label)
        } else {
            content.accessibilityElement(children: .contain)
        }
    }
}

/// Lays its views out in rows and wraps to a new row when one is full (badges, the link row).
struct DSFlowLayout: Layout {
    var spacing: CGFloat = DSSpacing.sm
    var lineSpacing: CGFloat?

    /// Each child's size for the last width asked about. Sizing and placing ask for the same width, so each child is
    /// measured once per layout instead of twice.
    struct Cache {
        var width: CGFloat?
        var sizes: [CGSize] = []
    }

    func makeCache(subviews: Subviews) -> Cache { Cache() }

    func updateCache(_ cache: inout Cache, subviews: Subviews) { cache = Cache() }

    private func sizes(_ subviews: Subviews, width: CGFloat, cache: inout Cache) -> [CGSize] {
        if cache.width != width || cache.sizes.count != subviews.count {
            cache.sizes = subviews.map { $0.sizeThatFits(ProposedViewSize(width: width, height: nil)) }
            cache.width = width
        }
        return cache.sizes
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout Cache) -> CGSize {
        let width = proposal.width ?? .infinity
        var x: CGFloat = 0
        var y: CGFloat = 0
        var rowHeight: CGFloat = 0
        var widest: CGFloat = 0
        for size in sizes(subviews, width: width, cache: &cache) {
            if x > 0, x + size.width > width {
                y += rowHeight + (lineSpacing ?? spacing)
                x = 0
                rowHeight = 0
            }
            x += size.width + spacing
            widest = max(widest, x - spacing)
            rowHeight = max(rowHeight, size.height)
        }
        return CGSize(width: proposal.width ?? widest, height: y + rowHeight)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout Cache) {
        var x = bounds.minX
        var y = bounds.minY
        var rowHeight: CGFloat = 0
        for (view, size) in zip(subviews, sizes(subviews, width: bounds.width, cache: &cache)) {
            if x > bounds.minX, x + size.width > bounds.maxX {
                y += rowHeight + (lineSpacing ?? spacing)
                x = bounds.minX
                rowHeight = 0
            }
            view.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
            x += size.width + spacing
            rowHeight = max(rowHeight, size.height)
        }
    }
}

#Preview("Image Card, brands") {
    ScrollView {
        VStack(spacing: DSSpacing.lg) {
            ForEach(DSTheme.allCases) { theme in
                DSImageCard(title: "Card title", description: "Short supporting description.", badges: [DSBadge("New")]) {
                    Image(systemName: "photo").font(.largeTitle)
                } actions: {
                    Button("Read more") { }.buttonStyle(.ds(size: .small))
                }
                .dsTheme(theme)
            }
        }
        .padding()
    }
}

#Preview("Image Card, link card") {
    ScrollView {
        VStack(spacing: DSSpacing.xl) {
            ForEach(DSImageCardStyle.allCases) { style in
                Button { } label: {
                    DSImageCard(
                        style: style, size: .large, mediaAspectRatio: 4 / 3, title: "Case study title",
                        description: "One line on the problem and the outcome.",
                        badges: [DSBadge("Design system", size: .small), DSBadge("iOS", size: .small), DSBadge("Web", size: .small)],
                        link: "Read the case study", note: Text(verbatim: "Password needed"), noteIcon: .lock
                    ) {
                        Image(systemName: "photo").font(.largeTitle)
                    }
                }
                .buttonStyle(.dsCard)
            }
        }
        .padding()
    }
}
