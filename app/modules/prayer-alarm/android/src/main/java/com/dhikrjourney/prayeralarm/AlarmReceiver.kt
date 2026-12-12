package com.dhikrjourney.prayeralarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import org.json.JSONObject

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    val a = intent.getStringExtra("alarm")?.let { JSONObject(it) } ?: return
    Alarms.post(ctx, a)
  }
}
