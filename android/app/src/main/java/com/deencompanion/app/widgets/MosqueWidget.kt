package com.deencompanion.app.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.format.DateUtils
import android.widget.RemoteViews
import com.deencompanion.app.MainActivity
import com.deencompanion.app.R

/**
 * Nearest Mosque widget showing name, distance, and address.
 * Tapping opens the app to /places/mosques.
 */
class MosqueWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { id -> update(context, appWidgetManager, id) }
    }

    companion object {
        fun update(context: Context, appWidgetManager: AppWidgetManager, widgetId: Int) {
            val age = WidgetPrefs.freshness(context, "widget_mosque_update", DateUtils.HOUR_IN_MILLIS)
            val expired = age is WidgetPrefs.Freshness.Expired
            val name = (if (expired) "" else WidgetPrefs.mosqueName(context)).ifEmpty { "No mosque yet" }
            val distance = WidgetPrefs.withAge(if (expired) "" else WidgetPrefs.mosqueDistance(context), age)
            val address = (if (expired) "" else WidgetPrefs.mosqueAddress(context)).ifEmpty {
                if (distance.isEmpty() || expired) "Allow location in the app to find mosques near you" else ""
            }

            val views = RemoteViews(context.packageName, R.layout.widget_mosque)
            views.setTextViewText(R.id.widget_mosque_name, name)
            views.setTextViewText(R.id.widget_mosque_distance, distance)
            views.setTextViewText(R.id.widget_mosque_address, address)

            val tapIntent = Intent(Intent.ACTION_VIEW, Uri.parse("com.deencompanion.lite:///places/mosques"), context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context, widgetId + 800, tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_mosque_root, pendingIntent)
            views.setContentDescription(R.id.widget_mosque_root, "Nearest mosque, $name. $distance. $address")

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
