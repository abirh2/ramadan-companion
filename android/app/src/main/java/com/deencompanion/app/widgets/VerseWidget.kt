package com.deencompanion.app.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.View
import android.widget.RemoteViews
import com.deencompanion.app.MainActivity
import com.deencompanion.app.R

/**
 * Ayah of the Day widget (Quran only -- hadiths have their own HadithWidget).
 * Displays the daily Quran verse with Arabic text (RTL) and English translation.
 * Tapping opens the app to /quran.
 */
class VerseWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { id -> update(context, appWidgetManager, id) }
    }

    companion object {
        fun update(context: Context, appWidgetManager: AppWidgetManager, widgetId: Int) {
            val arabic = WidgetPrefs.verseArabic(context)
            val translation = WidgetPrefs.verseTranslation(context).ifEmpty {
                "Today's ayah is not loaded. Open Deen Companion once."
            }
            val source = WidgetPrefs.verseSource(context)

            val views = RemoteViews(context.packageName, R.layout.widget_verse)
            views.setTextViewText(R.id.widget_verse_label, "Ayah of the Day")
            views.setTextViewText(R.id.widget_verse_arabic, arabic)
            views.setViewVisibility(R.id.widget_verse_arabic, if (arabic.isEmpty()) View.GONE else View.VISIBLE)
            views.setTextViewText(R.id.widget_verse_translation, translation)
            views.setTextViewText(R.id.widget_verse_source, source)

            val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse("com.deencompanion.lite:///quran"), context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context, widgetId + 100, tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_verse_root, pendingIntent)

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
