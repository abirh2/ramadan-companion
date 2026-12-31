import WidgetKit
import SwiftUI

// MARK: - Data Model

struct QiblaEntry: TimelineEntry {
    let date: Date
    let direction: String
    let compass: String
    let city: String
}

// MARK: - Timeline Provider

struct QiblaProvider: TimelineProvider {
    func placeholder(in context: Context) -> QiblaEntry {
        QiblaEntry(date: Date(), direction: "58", compass: "NE", city: "New York")
    }

    func getSnapshot(in context: Context, completion: @escaping (QiblaEntry) -> Void) {
        completion(currentEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<QiblaEntry>) -> Void) {
        let entry = currentEntry()
        // Qibla bearing is static per location; refresh every 6 hours
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 6, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
    }

    private func currentEntry() -> QiblaEntry {
        let direction = SharedDefaults.qiblaDirection
        let age = SharedDefaults.freshness(updatedKey: "widget_qibla_update", agedAfter: 86_400)
        if case .expired = age {
            return QiblaEntry(date: Date(), direction: "", compass: "", city: "")
        }
        if direction.isEmpty {
            return QiblaEntry(date: Date(), direction: "", compass: "", city: "")
        }
        return QiblaEntry(
            date: Date(),
            direction: direction,
            compass: SharedDefaults.qiblaCompass,
            city: { () -> String in
                let c = SharedDefaults.qiblaCity
                if case .aged(let ago) = age { return c.isEmpty ? ago : "\(c) \u{00B7} \(ago)" }
                return c
            }()
        )
    }
}

// MARK: - Compass Visual

private struct CompassView: View {
    let bearing: Double
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        ZStack {
            // Outer ring
            Circle()
                .stroke(WidgetTheme.subtleBorder(for: colorScheme), lineWidth: 1.5)

            // Tick marks at cardinal points
            ForEach([0, 90, 180, 270], id: \.self) { angle in
                Rectangle()
                    .fill(WidgetTheme.secondaryText(for: colorScheme).opacity(0.6))
                    .frame(width: 1.5, height: 6)
                    .offset(y: -39)
                    .rotationEffect(.degrees(Double(angle)))
            }
            // North mark: the arrow is measured from north, the dial does not turn with the phone.
            Text("N")
                .font(.caption2.weight(.bold))
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                .offset(y: -28)

            // Center dot
            Circle()
                .fill(WidgetTheme.secondaryText(for: colorScheme).opacity(0.3))
                .frame(width: 4, height: 4)

            // Qibla direction arrow
            VStack(spacing: 0) {
                Image(systemName: "arrowtriangle.up.fill")
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                Rectangle()
                    .fill(WidgetTheme.accent(for: colorScheme))
                    .frame(width: 2, height: 12)
            }
            .accentable()
            .offset(y: -14)
            .rotationEffect(.degrees(bearing))
        }
    }
}

// MARK: - Small Widget View

struct QiblaSmallView: View {
    let entry: QiblaEntry
    @Environment(\.colorScheme) var colorScheme

    private var bearingDegrees: Double {
        Double(entry.direction) ?? 0
    }

    private var displayBearing: String {
        if let d = Double(entry.direction) {
            return "\(Int(d))\u{00B0}"
        }
        return entry.direction
    }

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text("\(displayBearing) \(entry.compass) from north")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
                Spacer()
            }

            Spacer(minLength: 4)

            CompassView(bearing: bearingDegrees)
                .frame(width: 84, height: 84)

            Spacer(minLength: 4)

            HStack(spacing: 3) {
                Image(systemName: "location.fill")
                    .font(.caption2)
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                Text(entry.city)
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                    .lineLimit(1)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Qibla, \(displayBearing) \(entry.compass) from north, \(entry.city)")
    }
}

// MARK: - Entry View

struct QiblaWidgetEntryView: View {
    let entry: QiblaEntry

    var body: some View {
        Group {
            // No bearing yet: an arrow pointing up would read as "Qibla is north".
            if Double(entry.direction) == nil {
                WidgetEmptyState(title: "No Qibla yet", message: "Allow location in the app to see Qibla.")
            } else {
                QiblaSmallView(entry: entry)
            }
        }
        .widgetURL(URL(string: "com.deencompanion.app:///times"))
    }
}

// MARK: - Widget Configuration

struct QiblaWidget: Widget {
    let kind = "QiblaWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: QiblaProvider()) { entry in
            QiblaWidgetEntryView(entry: entry)
                .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
                .containerBackground(for: .widget) {
                    ThemedWidgetBackground()
                }
        }
        .configurationDisplayName("Qibla Direction")
        .description("Compass bearing towards Mecca.")
        .supportedFamilies([.systemSmall])
        .contentMarginsDisabled()
    }
}

// MARK: - Previews

#Preview(as: .systemSmall) {
    QiblaWidget()
} timeline: {
    QiblaEntry(date: .now, direction: "58", compass: "NE", city: "New York")
}
