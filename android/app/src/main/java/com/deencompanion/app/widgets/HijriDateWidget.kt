package com.deencompanion.app.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.widget.RemoteViews
import com.deencompanion.app.MainActivity
import com.deencompanion.app.R
import java.text.SimpleDateFormat
import java.time.LocalDate
import java.time.chrono.HijrahChronology
import java.time.temporal.ChronoField
import java.util.Date
import java.util.Locale

/**
 * Islamic (Hijri) Date widget. Shows the Hijri date with
 * Gregorian reference. Tapping opens the app to /calendar.
 *
 * The date is computed here (Umm al-Qura, device time zone) every time the
 * widget redraws, so it stays correct after midnight without opening the app.
 * The values saved by the app are only a fallback for Android 7 and older.
 */
class HijriDateWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { id -> update(context, appWidgetManager, id) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        // Redraw when the day, clock, or time zone changes.
        when (intent.action) {
            Intent.ACTION_DATE_CHANGED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED -> {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, HijriDateWidget::class.java))
                ids.forEach { id -> update(context, manager, id) }
            }
        }
    }

    companion object {
        private val MONTH_NAMES = arrayOf(
            "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
            "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Sha'ban",
            "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
        )

        private data class HijriParts(val day: Int, val monthName: String, val year: Int)

        /** Umm al-Qura date for today in the device zone plus the manual offset, or null below Android 8. */
        private fun computeHijri(context: Context): HijriParts? {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return null
            return try {
                val today = LocalDate.now().plusDays(WidgetPrefs.hijriOffsetDays(context).toLong())
                val hijri = HijrahChronology.INSTANCE.date(today)
                val month = hijri.get(ChronoField.MONTH_OF_YEAR)
                if (month !in 1..12) return null
                HijriParts(
                    day = hijri.get(ChronoField.DAY_OF_MONTH),
                    monthName = MONTH_NAMES[month - 1],
                    year = hijri.get(ChronoField.YEAR)
                )
            } catch (_: Exception) {
                null
            }
        }

        fun update(context: Context, appWidgetManager: AppWidgetManager, widgetId: Int) {
            val computed = computeHijri(context)
            val now = Date()
            val day = computed?.day?.toString() ?: WidgetPrefs.hijriDay(context).ifEmpty { "--" }
            val monthName = computed?.monthName ?: WidgetPrefs.hijriMonthName(context).ifEmpty { "Open app" }
            val year = computed?.year?.toString() ?: WidgetPrefs.hijriYear(context)
            val gregorianDate = if (computed != null) {
                SimpleDateFormat("MMM d", Locale.US).format(now)
            } else {
                WidgetPrefs.hijriGregorianDate(context)
            }
            val weekday = if (computed != null) {
                SimpleDateFormat("EEEE", Locale.US).format(now)
            } else {
                WidgetPrefs.hijriWeekday(context)
            }

            val views = RemoteViews(context.packageName, R.layout.widget_hijri)
            views.setTextViewText(R.id.widget_hijri_day, day)
            views.setTextViewText(R.id.widget_hijri_month, monthName)
            views.setTextViewText(R.id.widget_hijri_year, year)
            views.setTextViewText(R.id.widget_hijri_gregorian, gregorianDate)
            views.setTextViewText(R.id.widget_hijri_weekday, weekday)

            val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse("com.deencompanion.lite:///calendar"), context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context, widgetId + 500, tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_hijri_root, pendingIntent)
            views.setContentDescription(R.id.widget_hijri_root, "Islamic date, $day $monthName $year. $weekday, $gregorianDate")

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
