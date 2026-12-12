package com.dhikrjourney.prayeralarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** alarms do not survive a reboot or a clock change: set the saved ones again */
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    Alarms.arm(ctx, Alarms.load(ctx))
  }
}
