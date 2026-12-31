package com.deencompanion.app.widgets

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent

/**
 * Receives the INCREMENT_ZIKR broadcast sent when the user taps the
 * "+ Count" button on the Zikr widget. Increments the count in
 * SharedPreferences and immediately refreshes all ZikrWidget instances.
 */
class ZikrIncrementReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != ACTION_INCREMENT) return

        // Stop at the target so a slip cannot push the count past it.
        val count = WidgetPrefs.zikrCount(context)
        val target = WidgetPrefs.zikrTarget(context)
        if (target <= 0 || count < target) WidgetPrefs.setZikrCount(context, count + 1)

        // Refresh all ZikrWidget instances
        val manager = AppWidgetManager.getInstance(context)
        val ids = manager.getAppWidgetIds(
            ComponentName(context, ZikrWidget::class.java)
        )
        ids.forEach { id -> ZikrWidget.update(context, manager, id) }
    }

    companion object {
        const val ACTION_INCREMENT = "com.deencompanion.lite.ZIKR_INCREMENT"
    }
}
