import SwiftUI
import WidgetKit

// MARK: - Timeline

struct ThreadEntry: TimelineEntry {
    let date: Date
    let snapshot: ThreadSnapshot
}

struct ThreadProvider: TimelineProvider {
    func placeholder(in context: Context) -> ThreadEntry {
        ThreadEntry(date: Date(), snapshot: .sample)
    }

    func getSnapshot(in context: Context, completion: @escaping (ThreadEntry) -> Void) {
        let stored = SnapshotStore.load()
        let snapshot: ThreadSnapshot = context.isPreview && stored.places.isEmpty ? .sample : stored
        completion(ThreadEntry(date: Date(), snapshot: snapshot))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<ThreadEntry>) -> Void) {
        // The app calls WidgetCenter reload whenever rankings change, so the
        // widget never needs to poll.
        let entry = ThreadEntry(date: Date(), snapshot: SnapshotStore.load())
        completion(Timeline(entries: [entry], policy: .never))
    }
}

// MARK: - Widget

struct ThreadWidget: Widget {
    /// Must match lib/widget.ts WIDGET_KIND.
    static let kind = "FiloThreadWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: Self.kind, provider: ThreadProvider()) { entry in
            ThreadWidgetView(entry: entry)
                .containerBackground(.background, for: .widget)
                .widgetURL(DeepLink.rankings(category: entry.snapshot.category))
        }
        .configurationDisplayName("Your thread")
        .description("Your top places, in rank order.")
        .supportedFamilies([.systemSmall, .accessoryRectangular, .accessoryInline])
    }
}

struct ThreadWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ThreadEntry

    var body: some View {
        switch family {
        case .accessoryInline:
            InlineThreadView(snapshot: entry.snapshot)
        case .accessoryRectangular:
            LockScreenThreadView(snapshot: entry.snapshot)
        default:
            SmallThreadView(snapshot: entry.snapshot)
        }
    }
}

// MARK: - Shared style

enum ThreadStyle {
    /// Mona Sans SemiBold is bundled (targets/widget/MonaSans-SemiBold.ttf,
    /// registered via UIAppFonts). If it fails to load, SwiftUI falls back to
    /// the system font, so this can never crash.
    static func numeral(_ size: CGFloat) -> Font {
        .custom("MonaSans-SemiBold", size: size, relativeTo: .caption2)
    }

    static let thread = Color("thread")
    static let ink = Color("ink")
    static let inkSecondary = Color("inkSecondary")
    /// 2pt line, round caps, drawn under the beads at 80% opacity.
    static let threadWidth: CGFloat = 2
    static let threadOpacity = 0.8
}

/// A vertical red thread through the centres of `count` beads stacked with
/// `spacing` between them. Drawn with Canvas so it sits behind the beads.
struct ThreadLine: View {
    let count: Int
    let bead: CGFloat
    let spacing: CGFloat
    let color: Color

    var body: some View {
        Canvas { context, size in
            guard count > 1 else { return }
            let x = size.width / 2
            let top = bead / 2
            let bottom = top + CGFloat(count - 1) * (bead + spacing)
            var path = Path()
            path.move(to: CGPoint(x: x, y: top))
            path.addLine(to: CGPoint(x: x, y: bottom))
            context.stroke(
                path,
                with: .color(color.opacity(ThreadStyle.threadOpacity)),
                style: StrokeStyle(lineWidth: ThreadStyle.threadWidth, lineCap: .round)
            )
        }
        .frame(width: bead, height: CGFloat(max(count, 1)) * bead + CGFloat(max(count - 1, 0)) * spacing)
    }
}

/// A filled bead with its numeral. In full colour the numeral is white on
/// red (onThread); in tinted, vibrant (lock screen) and monochrome rendering
/// the numeral is knocked out of the bead so it stays legible in one colour.
struct Bead: View {
    @Environment(\.widgetRenderingMode) private var renderingMode
    let rank: Int
    let size: CGFloat
    let fill: Color
    let numeralSize: CGFloat

    var body: some View {
        let isFullColor = renderingMode == .fullColor
        ZStack {
            Circle().fill(fill)
            numeral
                .foregroundStyle(isFullColor ? Color.white : Color.black)
                .blendMode(isFullColor ? .normal : .destinationOut)
        }
        .compositingGroup()
        .frame(width: size, height: size)
    }

    private var numeral: some View {
        Text("\(rank)")
            .font(ThreadStyle.numeral(numeralSize))
            .minimumScaleFactor(0.6)
            .lineLimit(1)
            .padding(.horizontal, 2)
    }
}

// MARK: - systemSmall

struct SmallThreadView: View {
    let snapshot: ThreadSnapshot

    /// Bead "rows" size from docs/design-language.md. Four rows fit the small
    /// family without crowding; the snapshot carries five for future families.
    private let bead: CGFloat = 20
    private let spacing: CGFloat = 7
    private let maxRows = 4

    var body: some View {
        let places = Array(snapshot.places.prefix(maxRows))
        VStack(alignment: .leading, spacing: 10) {
            Text(snapshot.title)
                .font(.system(.caption, design: .default).weight(.medium))
                .foregroundStyle(ThreadStyle.inkSecondary)
                .lineLimit(1)

            if places.isEmpty {
                EmptyThreadView()
            } else {
                ZStack(alignment: .topLeading) {
                    ThreadLine(count: places.count, bead: bead, spacing: spacing, color: ThreadStyle.thread)
                        .widgetAccentable()
                    VStack(alignment: .leading, spacing: spacing) {
                        ForEach(places, id: \.self) { place in
                            HStack(spacing: 8) {
                                Bead(rank: place.rank, size: bead, fill: ThreadStyle.thread, numeralSize: 11)
                                    .widgetAccentable()
                                Text(place.name)
                                    .font(.system(.footnote).weight(.medium))
                                    .foregroundStyle(ThreadStyle.ink)
                                    .lineLimit(1)
                                    .truncationMode(.tail)
                            }
                            .frame(height: bead)
                            .accessibilityElement(children: .ignore)
                            .accessibilityLabel("Number \(place.rank), \(place.name)")
                        }
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

/// docs/design-language.md empty state: one loose thread and a line of copy.
struct EmptyThreadView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Canvas { context, size in
                var path = Path()
                path.move(to: CGPoint(x: 1, y: size.height / 2))
                path.addCurve(
                    to: CGPoint(x: size.width - 1, y: size.height / 2 - 3),
                    control1: CGPoint(x: size.width * 0.35, y: 0),
                    control2: CGPoint(x: size.width * 0.65, y: size.height)
                )
                context.stroke(
                    path,
                    with: .color(ThreadStyle.thread.opacity(ThreadStyle.threadOpacity)),
                    style: StrokeStyle(lineWidth: ThreadStyle.threadWidth, lineCap: .round)
                )
            }
            .frame(width: 44, height: 10)
            .widgetAccentable()

            Text("Your thread starts with one place.")
                .font(.system(.footnote))
                .foregroundStyle(ThreadStyle.ink)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

// MARK: - accessoryRectangular (lock screen, monochrome)

struct LockScreenThreadView: View {
    let snapshot: ThreadSnapshot

    private let bead: CGFloat = 14
    private let spacing: CGFloat = 4
    private let maxRows = 3

    var body: some View {
        let places = Array(snapshot.places.prefix(maxRows))
        if places.isEmpty {
            VStack(alignment: .leading, spacing: 2) {
                Text("Your thread")
                    .font(.headline)
                Text("Rank a place to start it.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            ZStack(alignment: .topLeading) {
                ThreadLine(count: places.count, bead: bead, spacing: spacing, color: .primary)
                VStack(alignment: .leading, spacing: spacing) {
                    ForEach(places, id: \.self) { place in
                        HStack(spacing: 6) {
                            Bead(rank: place.rank, size: bead, fill: .primary, numeralSize: 9)
                            Text(place.name)
                                .font(.system(.caption).weight(.medium))
                                .lineLimit(1)
                        }
                        .frame(height: bead)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel("Number \(place.rank), \(place.name)")
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
    }
}

// MARK: - accessoryInline

struct InlineThreadView: View {
    let snapshot: ThreadSnapshot

    var body: some View {
        if let first = snapshot.places.first {
            Text("#\(first.rank) \(first.name)")
        } else {
            Text("Filo · your thread")
        }
    }
}

// MARK: - Previews

#Preview(as: .systemSmall) {
    ThreadWidget()
} timeline: {
    ThreadEntry(date: .now, snapshot: .sample)
    ThreadEntry(date: .now, snapshot: .empty)
}

#Preview(as: .accessoryRectangular) {
    ThreadWidget()
} timeline: {
    ThreadEntry(date: .now, snapshot: .sample)
}

#Preview(as: .accessoryInline) {
    ThreadWidget()
} timeline: {
    ThreadEntry(date: .now, snapshot: .sample)
}
