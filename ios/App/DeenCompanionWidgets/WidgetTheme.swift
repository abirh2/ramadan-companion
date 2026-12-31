import SwiftUI
import WidgetKit

// MARK: - Brand Colors
// Converted to sRGB from the web tokens in src/app/globals.css (oklch). Android uses the
// same values in res/values/colors.xml and values-night/colors.xml. Change all three together.
enum WidgetTheme {
    // --teal (light) and --teal (dark): the brand accent
    static let teal = Color(red: 0.000, green: 0.239, blue: 0.228)
    static let tealBright = Color(red: 0.379, green: 0.714, blue: 0.672)
    // --gold (light) and --gold (dark): Jummah and special days
    static let gold = Color(red: 0.541, green: 0.407, blue: 0.211)
    static let goldBright = Color(red: 0.756, green: 0.639, blue: 0.443)
    // --canvas
    static let lightBg = Color(red: 0.977, green: 0.959, blue: 0.927)
    static let darkBg = Color(red: 0.024, green: 0.067, blue: 0.088)
    // --text-primary and --text-secondary
    static let lightPrimary = Color(red: 0.105, green: 0.082, blue: 0.050)
    static let lightSecondary = Color(red: 0.304, green: 0.276, blue: 0.240)
    static let darkPrimary = Color(red: 0.926, green: 0.906, blue: 0.875)
    static let darkSecondary = Color(red: 0.750, green: 0.728, blue: 0.693)
    // MARK: - Adaptive Helpers

    static func accent(for scheme: ColorScheme) -> Color {
        scheme == .dark ? tealBright : teal
    }

    static func brass(for scheme: ColorScheme) -> Color {
        scheme == .dark ? goldBright : gold
    }
    static func primaryText(for scheme: ColorScheme) -> Color {
        scheme == .dark ? darkPrimary : lightPrimary
    }

    static func secondaryText(for scheme: ColorScheme) -> Color {
        scheme == .dark ? darkSecondary : lightSecondary
    }

    static func background(for scheme: ColorScheme) -> Color {
        scheme == .dark ? darkBg : lightBg
    }

    static func cardFill(for scheme: ColorScheme) -> Color {
        scheme == .dark ? Color.white.opacity(0.06) : Color.white.opacity(0.7)
    }

    static func subtleBorder(for scheme: ColorScheme) -> Color {
        scheme == .dark ? Color.white.opacity(0.08) : Color.black.opacity(0.06)
    }

    static func highlightFill(for scheme: ColorScheme) -> Color {
        accent(for: scheme).opacity(scheme == .dark ? 0.18 : 0.12)
    }
}

// MARK: - Themed Container Background

struct ThemedWidgetBackground: View {
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        ZStack {
            WidgetTheme.background(for: colorScheme)

            // Subtle radial glow for depth
            RadialGradient(
                colors: [
                    WidgetTheme.accent(for: colorScheme).opacity(colorScheme == .dark ? 0.08 : 0.06),
                    Color.clear
                ],
                center: .topTrailing,
                startRadius: 0,
                endRadius: 200
            )
        }
    }
}

// MARK: - Pill Badge

struct PillBadge: View {
    let text: String
    var color: Color? = nil
    @Environment(\.colorScheme) var colorScheme

    var resolvedColor: Color {
        color ?? WidgetTheme.accent(for: colorScheme)
    }

    var body: some View {
        Text(text.uppercased())
            .font(.caption2.weight(.bold))
            .foregroundStyle(resolvedColor)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(
                Capsule()
                    .fill(resolvedColor.opacity(colorScheme == .dark ? 0.20 : 0.12))
            )
    }
}

// MARK: - Section Header

struct WidgetHeader: View {
    let icon: String
    let title: String
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: icon)
                .font(.caption2.weight(.semibold))
                .foregroundStyle(WidgetTheme.accent(for: colorScheme))
            Text(title.uppercased())
                .font(.caption2.weight(.bold))
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
                .tracking(0.5)
        }
    }
}

// MARK: - Empty State

/// Neutral card for widgets with no data yet. Plain help text, never styled as scripture.
struct WidgetEmptyState: View {
    let title: String
    let message: String
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.headline)
                .foregroundStyle(WidgetTheme.primaryText(for: colorScheme))
            Text(message)
                .font(.caption)
                .foregroundStyle(WidgetTheme.secondaryText(for: colorScheme))
        }
        .padding(16)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

// MARK: - Accented rendering

extension View {
    /// Puts the view in the accent group for iOS 18 tinted and clear widgets (no-op before iOS 16).
    @ViewBuilder func accentable(_ on: Bool = true) -> some View {
        if #available(iOS 16.0, *) { self.widgetAccentable(on) } else { self }
    }
}
