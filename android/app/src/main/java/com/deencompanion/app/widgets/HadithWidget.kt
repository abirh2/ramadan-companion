package com.deencompanion.app.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.format.DateUtils
import android.view.View
import android.widget.RemoteViews
import com.deencompanion.app.MainActivity
import com.deencompanion.app.R

/**
 * Hadith of the Day widget. Reads from dedicated hadith keys
 * (separate from verse/quran data). Tapping opens the app to /hadith.
 */
class HadithWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { id -> update(context, appWidgetManager, id) }
    }

    companion object {
        fun update(context: Context, appWidgetManager: AppWidgetManager, widgetId: Int) {
            val age = WidgetPrefs.freshness(context, "widget_hadith_update", DateUtils.DAY_IN_MILLIS)
            val expired = age is WidgetPrefs.Freshness.Expired
            val arabic = if (expired) "" else WidgetPrefs.hadithArabic(context)
            val translation = if (expired) "" else WidgetPrefs.hadithTranslation(context)
            val grade = WidgetPrefs.hadithGrade(context)
            val cut = arabic.endsWith("\u2026") || translation.endsWith("\u2026")
            val source = WidgetPrefs.withAge(
                if (expired) "" else WidgetPrefs.hadithSource(context) + if (cut) " \u00B7 Read full" else "",
                age
            )

            val views = RemoteViews(context.packageName, R.layout.widget_hadith)
            views.setTextViewText(R.id.widget_hadith_arabic, arabic)
            // Empty: plain help text, no quote marks and no grade badge.
            views.setTextViewText(
                R.id.widget_hadith_translation,
                if (translation.isEmpty()) "Today's hadith is not loaded. Open Deen Companion once."
                else "\u201C$translation\u201D"
            )
            views.setTextViewText(R.id.widget_hadith_grade, grade.uppercase())
            views.setViewVisibility(
                R.id.widget_hadith_grade,
                if (translation.isEmpty() || grade.isEmpty()) View.GONE else View.VISIBLE
            )
            views.setTextViewText(R.id.widget_hadith_source, source)

            val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse("com.deencompanion.lite:///hadith"), context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context, widgetId + 300, tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_hadith_root, pendingIntent)
            val gradeSpoken = if (translation.isEmpty() || grade.isEmpty()) "" else ", grade $grade"
            views.setContentDescription(R.id.widget_hadith_root, "Hadith of the day$gradeSpoken. ${if (translation.isEmpty()) "Not loaded. Open Deen Companion once" else translation}. $source")

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
