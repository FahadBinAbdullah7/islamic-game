package com.dhikrjourney.prayeralarm

import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray

class PrayerAlarmModule : Module() {
  private val ctx: Context get() = appContext.reactContext ?: throw IllegalStateException("no context")

  override fun definition() = ModuleDefinition {
    Name("PrayerAlarm")

    /** replace every prayer alarm with this list: [{ id, at (ms), title, body, url }] */
    Function("schedule") { json: String ->
      Alarms.cancelAll(ctx)
      Alarms.channel(ctx)
      Alarms.arm(ctx, JSONArray(json))
    }

    Function("cancelAll") { Alarms.cancelAll(ctx) }

    /** Android 14+ asks the user to allow full-screen alerts; true when they may show */
    Function("canFullScreen") {
      if (Build.VERSION.SDK_INT >= 34) (ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).canUseFullScreenIntent() else true
    }

    // exact timing for the reminders: allowed by the user on Android 12+ (otherwise they come a little late)
    Function("canExact") {
      if (Build.VERSION.SDK_INT >= 31) (ctx.getSystemService(Context.ALARM_SERVICE) as android.app.AlarmManager).canScheduleExactAlarms() else true
    }

    Function("openExactSettings") {
      if (Build.VERSION.SDK_INT >= 31) {
        val i = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${ctx.packageName}")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(i)
      }
    }

    Function("openFullScreenSettings") {
      if (Build.VERSION.SDK_INT >= 34) {
        val i = Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:${ctx.packageName}")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(i)
      }
    }

    /** after the prayer screen: back behind the lock screen; `unlock` asks to unlock (to keep using the app) */
    Function("release") { unlock: Boolean ->
      Alarms.clearShown(ctx)
      val a = LockScreen.activity?.get()
      if (a != null) {
        val km = a.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        if (km.isKeyguardLocked) {
          // to keep using the app, ask to unlock; otherwise step back so the lock screen returns at once
          if (unlock && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) a.runOnUiThread { km.requestDismissKeyguard(a, null) }
          else if (!unlock) a.runOnUiThread { a.moveTaskToBack(true) }
        }
      }
      LockScreen.apply(a, false)
    }

    Function("isLocked") {
      (ctx.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager).isKeyguardLocked
    }
  }
}
