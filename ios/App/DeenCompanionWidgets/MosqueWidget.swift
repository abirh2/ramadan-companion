import WidgetKit
import SwiftUI

// MARK: - Data Model

struct MosqueEntry: TimelineEntry {
    let date: Date
    let name: String
    let distance: String
    let address: String
}

// MARK: - Timeline Provider

struct MosqueProvider: TimelineProvider {
    func placeholder(in context: Context) -> MosqueEntry {
        MosqueEntry(date: Date(), name: "East London Mosque", distance: "0.8 mi", address: "Whitechapel Rd")
    }

    func getSnapshot(in context: Context, completion: @escaping (MosqueEntry) -> Void) {
        completion(currentEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<MosqueEntry>) -> Void) {
        let entry = currentEntry()
        // Mosque data is location-dependent; refresh every 30 minutes
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
    }

    private func currentEntry() -> MosqueEntry {
        let name = SharedDefaults.mosqueName
        let age = SharedDefaults.freshness(updatedKey: "widget_mosque_update", agedAfter: 3_600)
        if case .expired = age {
            return MosqueEntry(date: Date(), name: "No mosque yet", distance: "", address: "Open Deen Companion to refresh nearby mosques")
        }
        if name.isEmpty {
            return MosqueEntry(date: Date(), name: "No mosque yet", distance: "", address: "Allow location in the app to find mosques near you")
        }
        return MosqueEntry(
            date: Date(),
            name: name,
            distance: { () -> String in
                let d = SharedDefaults.mosqueDistance
                if case .aged(let ago) = age { return d.isEmpty ? ago : "\(d) \u{00B7} \(ago)" }
                return d
            }(),
            address: SharedDefaults.mosqueAddress
        )
    }
}

// MARK: - Small Widget View

struct MosqueSmallView: View {
    let entry: MosqueEntry
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Image(systemName: "building.columns.fill")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                    .frame(width: 28, height: 28)
                    .background(
                        Circle()
                            .fill(WidgetTheme.highlightFill(for: colorScheme))
                    )

                Spacer()

                if !entry.distance.isEmpty {
                    Image(systemName: "location.fill")
                        .font(.caption2)
                        .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                }
            }

            Spacer(minLength: 4)

            Text("NEAREST")
                .font(.caption2.weight(.bold))
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                .tracking(0.5)

            Text(entry.name)
                .font(.subheadline.weight(.bold))
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
                .lineLimit(2)
                .minimumScaleFactor(0.85)

            Spacer(minLength: 4)

            if !entry.distance.isEmpty {
                Text(entry.distance)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
            } else if !entry.address.isEmpty {
                Text(entry.address)
                    .font(.caption2)
                    .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                    .lineLimit(3)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

// MARK: - Entry View

struct MosqueWidgetEntryView: View {
    let entry: MosqueEntry

    var body: some View {
        MosqueSmallView(entry: entry)
            .widgetURL(URL(string: "com.deencompanion.app:///places/mosques"))
    }
}

// MARK: - Widget Configuration

struct MosqueWidget: Widget {
    let kind = "MosqueWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: MosqueProvider()) { entry in
            MosqueWidgetEntryView(entry: entry)
                .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
                .containerBackground(for: .widget) {
                    ThemedWidgetBackground()
                }
        }
        .configurationDisplayName("Nearest Mosque")
        .description("Your closest mosque at a glance.")
        .supportedFamilies([.systemSmall])
        .contentMarginsDisabled()
    }
}

// MARK: - Previews

#Preview(as: .systemSmall) {
    MosqueWidget()
} timeline: {
    MosqueEntry(date: .now, name: "East London Mosque", distance: "0.8 mi", address: "Whitechapel Rd")
}
