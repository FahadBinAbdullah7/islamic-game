package com.dhikrjourney.prayeralarm

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import org.json.JSONArray
import org.json.JSONObject

/**
 * Prayer alarms: at each time a notification is posted with a full-screen intent, so the prayer
 * screen comes up by itself (over the lock screen too), the way an alarm or calendar invite does.
 * The list is kept so it can be set again after a reboot.
 */
object Alarms {
  const val CHANNEL = "prayer_screen"
  const val EXTRA_ALARM = "dj_prayer_alarm"
  private const val PREFS = "dj_prayer_alarms"
  private const val KEY = "list"

  fun save(ctx: Context, list: JSONArray) =
    ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, list.toString()).apply()

  fun load(ctx: Context): JSONArray =
    try { JSONArray(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, "[]")) } catch (e: Exception) { JSONArray() }

  private fun alarmIntent(ctx: Context, a: JSONObject): PendingIntent {
    val i = Intent(ctx, AlarmReceiver::class.java).putExtra("alarm", a.toString())
    return PendingIntent.getBroadcast(ctx, a.getInt("id"), i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  /** opens the app at the alarm's link, marked so the activity may show over the lock screen */
  fun openIntent(ctx: Context, a: JSONObject): PendingIntent {
    val launch = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName) ?: Intent()
    launch.action = Intent.ACTION_VIEW
    launch.data = Uri.parse(a.getString("url"))
    launch.putExtra(EXTRA_ALARM, true)
    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    return PendingIntent.getActivity(ctx, 100000 + a.getInt("id"), launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  fun cancelAll(ctx: Context) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val list = load(ctx)
    for (k in 0 until list.length()) am.cancel(alarmIntent(ctx, list.getJSONObject(k)))
    save(ctx, JSONArray())
  }

  fun arm(ctx: Context, list: JSONArray) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val now = System.currentTimeMillis()
    val kept = JSONArray()
    for (k in 0 until list.length()) {
      val a = list.getJSONObject(k)
      val at = a.getLong("at")
      if (at <= now) continue
      kept.put(a)
      val op = alarmIntent(ctx, a)
      val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms()
      if (exact) am.setAlarmClock(AlarmManager.AlarmClockInfo(at, openIntent(ctx, a)), op)
      else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, op)
    }
    save(ctx, kept)
  }

  fun channel(ctx: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val nm = ctx.getSystemService(NotificationManager::class.java)
    if (nm.getNotificationChannel(CHANNEL) != null) return
    val ch = NotificationChannel(CHANNEL, "Prayer time", NotificationManager.IMPORTANCE_HIGH)
    ch.lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
    ch.enableVibration(true)
    ch.vibrationPattern = longArrayOf(0, 220, 160, 220)
    ch.enableLights(true)
    ch.lightColor = 0xFFE3B04B.toInt()
    ch.setSound(
      RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
      AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(),
    )
    nm.createNotificationChannel(ch)
  }

  /** remove prayer notifications already showing (a new one replaces them; closing the screen clears them) */
  fun clearShown(ctx: Context) {
    val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      for (sb in nm.activeNotifications) if (sb.notification.channelId == CHANNEL || sb.id in 7000..7999) nm.cancel(sb.tag, sb.id)
    }
  }

  fun post(ctx: Context, a: JSONObject) {
    channel(ctx)
    clearShown(ctx)
    val open = openIntent(ctx, a)
    val icon = ctx.resources.getIdentifier("notification_icon", "drawable", ctx.packageName).takeIf { it != 0 } ?: ctx.applicationInfo.icon
    val n = NotificationCompat.Builder(ctx, CHANNEL)
      .setSmallIcon(icon)
      .setColor(0xFFE3B04B.toInt())
      .setContentTitle(a.optString("title"))
      .setContentText(a.optString("body").lineSequence().firstOrNull() ?: "")
      .setStyle(NotificationCompat.BigTextStyle().bigText(a.optString("body")))
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setAutoCancel(true)
      .setContentIntent(open)
      .setTimeoutAfter(30 * 60_000L)
      .apply { if (a.optBoolean("popup", true)) setFullScreenIntent(open, true) }
      .build()
    val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    nm.notify(a.getInt("id"), n)
  }
}
