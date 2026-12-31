import WidgetKit
import SwiftUI

// MARK: - Data Model

struct HijriEntry: TimelineEntry {
    let date: Date
    let hijriDay: String
    let hijriMonthName: String
    let hijriYear: String
    let gregorianDate: String
    let weekday: String
}

// MARK: - Timeline Provider

struct HijriProvider: TimelineProvider {
    func placeholder(in context: Context) -> HijriEntry {
        HijriEntry(
            date: Date(),
            hijriDay: "14", hijriMonthName: "Ramadan", hijriYear: "1447",
            gregorianDate: "Feb 26", weekday: "Friday"
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (HijriEntry) -> Void) {
        completion(currentEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<HijriEntry>) -> Void) {
        // One entry per local midnight for the next week, computed on the device.
        // The widget therefore shows the right Hijri date even if the app is not opened.
        let calendar = Calendar.current
        let now = Date()
        var entries: [HijriEntry] = [currentEntry(for: now)]
        let todayStart = calendar.startOfDay(for: now)
        for dayOffset in 1...7 {
            guard let midnight = calendar.date(byAdding: .day, value: dayOffset, to: todayStart) else { continue }
            entries.append(currentEntry(for: midnight))
        }
        let refreshAt = calendar.date(byAdding: .day, value: 7, to: todayStart) ?? now.addingTimeInterval(6 * 3600)
        completion(Timeline(entries: entries, policy: .after(refreshAt)))
    }

    private static let monthNames = [
        "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
        "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Sha'ban",
        "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
    ]

    /// Umm al-Qura date for `date` in the device time zone, plus the user's manual day offset.
    /// Returns nil if the calendar cannot produce a valid date, so the caller can fall back.
    private func computedEntry(for date: Date) -> HijriEntry? {
        var hijri = Calendar(identifier: .islamicUmmAlQura)
        hijri.timeZone = TimeZone.current
        let adjusted = Calendar.current.date(byAdding: .day, value: SharedDefaults.hijriOffsetDays, to: date) ?? date
        let parts = hijri.dateComponents([.day, .month, .year], from: adjusted)
        guard let day = parts.day, let month = parts.month, let year = parts.year,
              (1...12).contains(month) else { return nil }

        let dayFormat = DateFormatter()
        dayFormat.locale = Locale(identifier: "en_US")
        dayFormat.timeZone = TimeZone.current
        dayFormat.dateFormat = "MMM d"
        let weekdayFormat = DateFormatter()
        weekdayFormat.locale = Locale(identifier: "en_US")
        weekdayFormat.timeZone = TimeZone.current
        weekdayFormat.dateFormat = "EEEE"

        return HijriEntry(
            date: date,
            hijriDay: String(day),
            hijriMonthName: HijriProvider.monthNames[month - 1],
            hijriYear: String(year),
            gregorianDate: dayFormat.string(from: date),
            weekday: weekdayFormat.string(from: date)
        )
    }

    private func currentEntry(for date: Date = Date()) -> HijriEntry {
        if let computed = computedEntry(for: date) { return computed }
        let day = SharedDefaults.hijriDay
        if day.isEmpty {
            return HijriEntry(
                date: Date(),
                hijriDay: "--", hijriMonthName: "Open app", hijriYear: "",
                gregorianDate: "", weekday: ""
            )
        }
        return HijriEntry(
            date: Date(),
            hijriDay: day,
            hijriMonthName: SharedDefaults.hijriMonthName,
            hijriYear: SharedDefaults.hijriYear,
            gregorianDate: SharedDefaults.hijriGregorianDate,
            weekday: SharedDefaults.hijriWeekday
        )
    }
}

// MARK: - Small Widget View

struct HijriSmallView: View {
    let entry: HijriEntry
    @Environment(\.colorScheme) var colorScheme

    private var isJummah: Bool {
        Calendar(identifier: .gregorian).component(.weekday, from: entry.date) == 6 // locale-proof
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Image(systemName: "calendar")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
                    .frame(width: 22, height: 22)
                    .background(
                        Circle()
                            .fill(WidgetTheme.highlightFill(for: colorScheme))
                    )

                Spacer()

                if isJummah {
                    PillBadge(text: "Jummah", color: WidgetTheme.brass(for: colorScheme))
                }
            }

            Spacer(minLength: 4)

            Text(entry.hijriDay)
                .font(.system(.largeTitle, design: .rounded).weight(.bold))
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
                .lineLimit(1)

            Text(entry.hijriMonthName)
                .font(.title3.weight(.semibold))
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
                .lineLimit(1)
                .minimumScaleFactor(0.85)

            Spacer(minLength: 2)

            if !entry.gregorianDate.isEmpty {
                Text(entry.gregorianDate)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
            }
            if !entry.hijriYear.isEmpty {
                Text("\(entry.hijriYear) AH")
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(WidgetTheme.accent(for: colorScheme))
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Islamic date, \(entry.hijriDay) \(entry.hijriMonthName) \(entry.hijriYear)\(isJummah ? ", Jummah" : ""). \(entry.gregorianDate)")
    }
}

// MARK: - Lock Screen Views

@available(iOS 16.0, *)
struct HijriAccessoryRectangularView: View {
    let entry: HijriEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("\(entry.hijriDay) \(entry.hijriMonthName)")
                .font(.headline.bold())
                .widgetAccentable()
            Text("\(entry.hijriYear) AH")
                .font(.subheadline)
            if !entry.gregorianDate.isEmpty {
                Text(entry.gregorianDate)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

@available(iOS 16.0, *)
struct HijriAccessoryInlineView: View {
    let entry: HijriEntry

    var body: some View {
        Label("\(entry.hijriDay) \(entry.hijriMonthName) \(entry.hijriYear)", systemImage: "calendar")
    }
}

// MARK: - Entry View

struct HijriWidgetEntryView: View {
    let entry: HijriEntry
    @Environment(\.widgetFamily) var family

    var body: some View {
        Group {
        switch family {
        case .systemSmall:
            HijriSmallView(entry: entry)
        case .accessoryRectangular:
            if #available(iOS 16.0, *) {
                HijriAccessoryRectangularView(entry: entry)
            }
        case .accessoryInline:
            if #available(iOS 16.0, *) {
                HijriAccessoryInlineView(entry: entry)
            }
        default:
            HijriSmallView(entry: entry)
        }
        }
        .widgetURL(URL(string: "com.deencompanion.app:///calendar"))
    }
}

// MARK: - Widget Configuration

struct HijriDateWidget: Widget {
    let kind = "HijriDateWidget"

    private var supportedFamilies: [WidgetFamily] {
        var families: [WidgetFamily] = [.systemSmall]
        if #available(iOS 16.0, *) {
            families.append(contentsOf: [.accessoryRectangular, .accessoryInline])
        }
        return families
    }

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: HijriProvider()) { entry in
            HijriWidgetEntryView(entry: entry)
                .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
                .containerBackground(for: .widget) {
                    ThemedWidgetBackground()
                }
        }
        .configurationDisplayName("Islamic Date")
        .description("Hijri calendar date with Gregorian reference.")
        .supportedFamilies(supportedFamilies)
        .contentMarginsDisabled()
    }
}

// MARK: - Previews

#Preview(as: .systemSmall) {
    HijriDateWidget()
} timeline: {
    HijriEntry(
        date: .now,
        hijriDay: "14", hijriMonthName: "Ramadan", hijriYear: "1447",
        gregorianDate: "Feb 26", weekday: "Friday"
    )
}
