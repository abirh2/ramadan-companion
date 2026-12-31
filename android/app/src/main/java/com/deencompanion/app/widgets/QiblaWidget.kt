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
 * Qibla Direction widget showing compass bearing to Mecca.
 * Tapping opens the app to /times (where Qibla is displayed).
 */
class QiblaWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { id -> update(context, appWidgetManager, id) }
    }

    companion object {
        fun update(context: Context, appWidgetManager: AppWidgetManager, widgetId: Int) {
            val age = WidgetPrefs.freshness(context, "widget_qibla_update", DateUtils.DAY_IN_MILLIS)
            val direction = if (age is WidgetPrefs.Freshness.Expired) "" else WidgetPrefs.qiblaDirection(context)
            val hasBearing = direction.isNotEmpty()
            // The arrow angle is measured from north, so say so.
            val compass = if (hasBearing) "${WidgetPrefs.qiblaCompass(context)} from north".trim() else ""
            val city = if (hasBearing) WidgetPrefs.withAge(WidgetPrefs.qiblaCity(context), age) else "Allow location in the app to see Qibla."

            val views = RemoteViews(context.packageName, R.layout.widget_qibla)
            views.setTextViewText(R.id.widget_qibla_degrees, if (hasBearing) "${direction}\u00B0" else "")
            views.setViewVisibility(R.id.widget_qibla_degrees, if (hasBearing) View.VISIBLE else View.GONE)
            views.setTextViewText(R.id.widget_qibla_compass, compass)
            views.setTextViewText(R.id.widget_qibla_city, city)

            val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse("com.deencompanion.lite:///times"), context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context, widgetId + 700, tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_qibla_root, pendingIntent)
            views.setContentDescription(R.id.widget_qibla_root, if (hasBearing) "Qibla, $direction degrees $compass. $city" else city)

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
