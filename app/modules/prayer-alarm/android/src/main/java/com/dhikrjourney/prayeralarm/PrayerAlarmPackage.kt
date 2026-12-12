package com.dhikrjourney.prayeralarm

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener
import java.lang.ref.WeakReference

/** lets the app show over the lock screen and light the screen, only when a prayer alarm opened it */
object LockScreen {
  var activity: WeakReference<Activity>? = null

  fun apply(a: Activity?, on: Boolean) {
    a ?: return
    a.runOnUiThread {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
        a.setShowWhenLocked(on)
        a.setTurnScreenOn(on)
      } else {
        @Suppress("DEPRECATION")
        val f = android.view.WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or android.view.WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
        if (on) a.window.addFlags(f) else a.window.clearFlags(f)
      }
    }
  }

  fun check(a: Activity?, intent: Intent?) {
    if (intent?.getBooleanExtra(Alarms.EXTRA_ALARM, false) == true) apply(a, true)
  }
}

class PrayerAlarmPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context?): List<ReactActivityLifecycleListener> =
    listOf(object : ReactActivityLifecycleListener {
      override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
        LockScreen.activity = WeakReference(activity)
        LockScreen.check(activity, activity.intent)
      }

      override fun onResume(activity: Activity) {
        LockScreen.activity = WeakReference(activity)
      }

      override fun onNewIntent(intent: Intent): Boolean {
        LockScreen.check(LockScreen.activity?.get(), intent)
        return false
      }
    })
}
