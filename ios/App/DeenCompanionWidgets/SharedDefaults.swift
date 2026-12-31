import Foundation

/// Shared UserDefaults suite used by both the main app (via Capacitor Preferences
/// plugin) and the widget extension. Both targets must have the App Group
/// "group.com.deencompanion.app" enabled in Signing & Capabilities.
enum SharedDefaults {
    static let suiteName = "group.com.deencompanion.app"

    private static var store: UserDefaults? {
        UserDefaults(suiteName: suiteName)
    }

    // MARK: - Data age

    enum Freshness { case fresh, aged(String), expired }

    /// Reads the app's ISO `widget_*_update` stamp. A missing or unreadable stamp counts as fresh so data is never hidden by mistake.
    static func freshness(updatedKey: String, agedAfter: TimeInterval, expiredAfter: TimeInterval = 7 * 86_400) -> Freshness {
        guard let raw = store?.string(forKey: updatedKey) else { return .fresh }
        let plain = ISO8601DateFormatter()
        let fractional = ISO8601DateFormatter()
        fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        guard let date = fractional.date(from: raw) ?? plain.date(from: raw) else { return .fresh }
        let age = Date().timeIntervalSince(date)
        if age > expiredAfter { return .expired }
        if age > agedAfter {
            return .aged(RelativeDateTimeFormatter().localizedString(for: date, relativeTo: Date()))
        }
        return .fresh
    }

    // MARK: - Next Prayer Widget

    static var prayerSnapshotJSON: String { store?.string(forKey: "widget_prayer_snapshot_v1") ?? "" }

    // MARK: - Verse Widget (Quran only)

    static var verseType: String { store?.string(forKey: "widget_verse_type") ?? "quran" }
    static var verseArabic: String { store?.string(forKey: "widget_verse_arabic") ?? "" }
    static var verseTranslation: String { store?.string(forKey: "widget_verse_translation") ?? "" }
    static var verseSource: String { store?.string(forKey: "widget_verse_source") ?? "" }

    // MARK: - Hadith Widget (separate from verse)

    static var hadithArabic: String { store?.string(forKey: "widget_hadith_arabic") ?? "" }
    static var hadithTranslation: String { store?.string(forKey: "widget_hadith_translation") ?? "" }
    static var hadithSource: String { store?.string(forKey: "widget_hadith_source") ?? "" }
    static var hadithGrade: String { store?.string(forKey: "widget_hadith_grade") ?? "" }

    // MARK: - Zikr Widget

    static var zikrArabic: String { store?.string(forKey: "widget_zikr_arabic") ?? "سُبْحَانَ ٱللَّٰهِ" }
    static var zikrTransliteration: String { store?.string(forKey: "widget_zikr_transliteration") ?? "SubhanAllah" }
    static var zikrCount: Int {
        Int(store?.string(forKey: "widget_zikr_count") ?? "0") ?? 0
    }
    static var zikrTarget: Int {
        Int(store?.string(forKey: "widget_zikr_target") ?? "33") ?? 33
    }

    static func setZikrCount(_ count: Int) {
        store?.set(String(count), forKey: "widget_zikr_count")
    }

    // MARK: - Hijri Date Widget

    static var hijriDay: String { store?.string(forKey: "widget_hijri_day") ?? "" }
    static var hijriMonthName: String { store?.string(forKey: "widget_hijri_month_name") ?? "" }
    static var hijriYear: String { store?.string(forKey: "widget_hijri_year") ?? "" }
    static var hijriGregorianDate: String { store?.string(forKey: "widget_hijri_gregorian_date") ?? "" }
    static var hijriWeekday: String { store?.string(forKey: "widget_hijri_weekday") ?? "" }
    /// Manual Hijri day correction chosen by the user (whole days, usually 0).
    static var hijriOffsetDays: Int { Int(store?.string(forKey: "widget_hijri_offset") ?? "0") ?? 0 }

    // MARK: - Qibla Widget

    static var qiblaDirection: String { store?.string(forKey: "widget_qibla_direction") ?? "" }
    static var qiblaCompass: String { store?.string(forKey: "widget_qibla_compass") ?? "" }
    static var qiblaCity: String { store?.string(forKey: "widget_qibla_city") ?? "" }

    // MARK: - Mosque Widget

    static var mosqueName: String { store?.string(forKey: "widget_mosque_name") ?? "" }
    static var mosqueDistance: String { store?.string(forKey: "widget_mosque_distance") ?? "" }
    static var mosqueAddress: String { store?.string(forKey: "widget_mosque_address") ?? "" }

}
