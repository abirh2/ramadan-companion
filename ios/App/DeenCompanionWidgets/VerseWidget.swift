import WidgetKit
import SwiftUI

// MARK: - Data Model

struct VerseEntry: TimelineEntry {
    let date: Date
    let arabic: String
    let translation: String
    let source: String
    var isPlaceholder: Bool = false
    /// The bridge ends clipped text with an ellipsis.
    var isCut: Bool { arabic.hasSuffix("\u{2026}") || translation.hasSuffix("\u{2026}") }
}

// MARK: - Timeline Provider

struct VerseProvider: TimelineProvider {
    func placeholder(in context: Context) -> VerseEntry {
        VerseEntry(
            date: Date(),
            arabic: "\u{0628}\u{0650}\u{0633}\u{0652}\u{0645}\u{0650} \u{0671}\u{0644}\u{0644}\u{0651}\u{064E}\u{0670}\u{0647}\u{0650} \u{0671}\u{0644}\u{0631}\u{0651}\u{064E}\u{062D}\u{0652}\u{0645}\u{064E}\u{0670}\u{0646}\u{0650} \u{0671}\u{0644}\u{0631}\u{0651}\u{064E}\u{062D}\u{0650}\u{064A}\u{0645}\u{0650}",
            translation: "In the name of Allah, the Most Gracious, the Most Merciful.",
            source: "Surah Al-Fatiha 1:1"
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (VerseEntry) -> Void) {
        completion(currentEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<VerseEntry>) -> Void) {
        let entry = currentEntry()
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextUpdate)))
    }

    private func currentEntry() -> VerseEntry {
        let arabic = SharedDefaults.verseArabic
        let translation = SharedDefaults.verseTranslation
        let source = SharedDefaults.verseSource

        let age = SharedDefaults.freshness(updatedKey: "widget_verse_update", agedAfter: 86_400)
        if case .expired = age { return VerseEntry(date: Date(), arabic: "", translation: "", source: "", isPlaceholder: true) }
        if arabic.isEmpty {
            return VerseEntry(date: Date(), arabic: "", translation: "", source: "", isPlaceholder: true)
        }
        var label = source
        if case .aged(let ago) = age { label = source.isEmpty ? ago : "\(source) \u{00B7} \(ago)" }
        return VerseEntry(date: Date(), arabic: arabic, translation: translation, source: label)
    }
}

// MARK: - Medium Widget View

struct VerseMediumView: View {
    let entry: VerseEntry
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                WidgetHeader(icon: "book.closed.fill", title: "Ayah of the Day")
                Spacer()
                Image(systemName: "play.circle.fill")
                    .font(.body)
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
            }

            Text(entry.arabic)
                .font(.body)
                .environment(\.layoutDirection, .rightToLeft)
                .multilineTextAlignment(.trailing)
                .lineSpacing(6)
                .lineLimit(2)
                .frame(maxWidth: .infinity, alignment: .trailing)
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))

            Text(entry.translation)
                .font(.caption)
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                .lineLimit(2)
                .frame(maxWidth: .infinity, alignment: .leading)

            Spacer(minLength: 0)

            if !entry.source.isEmpty {
                HStack {
                    Text(entry.source)
                        .font(.caption2.weight(.medium))
                        .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                    Spacer()
                    if entry.isCut {
                        Text("Read full")
                            .font(.caption2)
                            .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                    }
                }
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

// MARK: - Large Widget View

struct VerseLargeView: View {
    let entry: VerseEntry
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            WidgetHeader(icon: "book.closed.fill", title: "Ayah of the Day")

            Rectangle()
                .fill(WidgetTheme.accent(for: colorScheme).opacity(0.2))
                .frame(height: 1)

            Text(entry.arabic)
                .font(.title3)
                .environment(\.layoutDirection, .rightToLeft)
                .multilineTextAlignment(.trailing)
                .frame(maxWidth: .infinity, alignment: .trailing)
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
                .lineSpacing(6)
                .lineLimit(6)

            Text(entry.translation)
                .font(.subheadline)
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                .lineSpacing(4)
                .frame(maxWidth: .infinity, alignment: .leading)
                .lineLimit(5)

            Spacer()

            if !entry.source.isEmpty {
                HStack(spacing: 4) {
                    Image(systemName: "book.closed.fill")
                        .font(.caption2)
                    Text(entry.source)
                        .font(.caption)
                    if entry.isCut {
                        Spacer()
                        Text("Read full")
                            .font(.caption)
                            .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                    }
                }
                .foregroundStyle(WidgetTheme.accent(for: colorScheme))
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

// MARK: - Entry View

struct VerseWidgetEntryView: View {
    let entry: VerseEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        Group {
            if entry.isPlaceholder {
                WidgetEmptyState(title: "Today's ayah is not loaded", message: "Open Deen Companion once.")
            } else if family == .systemLarge {
                VerseLargeView(entry: entry)
            } else {
                VerseMediumView(entry: entry)
            }
        }
        .widgetURL(URL(string: "com.deencompanion.app:///quran"))
    }
}

// MARK: - Widget Configuration

struct VerseWidget: Widget {
    let kind = "VerseWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: VerseProvider()) { entry in
            VerseWidgetEntryView(entry: entry)
                .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
                .containerBackground(for: .widget) {
                    ThemedWidgetBackground()
                }
        }
        .configurationDisplayName("Ayah of the Day")
        .description("Daily Quran verse with Arabic text and translation.")
        .supportedFamilies([.systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}

// MARK: - Previews

#Preview(as: .systemMedium) {
    VerseWidget()
} timeline: {
    VerseEntry(
        date: .now,
        arabic: "\u{0625}\u{0650}\u{0646}\u{0651}\u{064E}\u{0645}\u{064E}\u{0627} \u{064A}\u{064E}\u{062E}\u{0652}\u{0634}\u{064E}\u{0649} \u{0671}\u{0644}\u{0644}\u{0651}\u{064E}\u{0670}\u{0647}\u{064E} \u{0645}\u{0650}\u{0646}\u{0652} \u{0639}\u{0650}\u{0628}\u{064E}\u{0627}\u{062F}\u{0650}\u{0647}\u{0650} \u{0671}\u{0644}\u{0652}\u{0639}\u{064F}\u{0644}\u{064E}\u{0645}\u{064E}\u{0670}\u{0653}\u{0624}\u{064F}\u{0627}\u{06DF}",
        translation: "Only those fear Allah, from among His servants, who have knowledge.",
        source: "Surah Fatir 35:28"
    )
}

#Preview(as: .systemLarge) {
    VerseWidget()
} timeline: {
    VerseEntry(
        date: .now,
        arabic: "\u{0625}\u{0650}\u{0646}\u{0651}\u{064E}\u{0645}\u{064E}\u{0627} \u{064A}\u{064E}\u{062E}\u{0652}\u{0634}\u{064E}\u{0649} \u{0671}\u{0644}\u{0644}\u{0651}\u{064E}\u{0670}\u{0647}\u{064E} \u{0645}\u{0650}\u{0646}\u{0652} \u{0639}\u{0650}\u{0628}\u{064E}\u{0627}\u{062F}\u{0650}\u{0647}\u{0650} \u{0671}\u{0644}\u{0652}\u{0639}\u{064F}\u{0644}\u{064E}\u{0645}\u{064E}\u{0670}\u{0653}\u{0624}\u{064F}\u{0627}\u{06DF}",
        translation: "Only those fear Allah, from among His servants, who have knowledge.",
        source: "Surah Fatir 35:28"
    )
}
