package com.dashcamra

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class RecordingReceiver : BroadcastReceiver() {

  override fun onReceive(context: Context, intent: Intent) {
    Log.d("RecordingReceiver", "🔥 RECEIVED ALARM 🔥")

    val cameraType = intent.getStringExtra("cameraType")
    val duration = intent.getIntExtra("duration", 60)

    Log.d("RecordingReceiver", "Camera: $cameraType | Duration: $duration")

    // ✅ Activity open (ONLY ONCE)
    val activityIntent = Intent(context, MainActivity::class.java)
    activityIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    activityIntent.putExtra("fromAlarm", true)
    context.startActivity(activityIntent)

    // ✅ Service start
    val serviceIntent = Intent(context, RecordingService::class.java)
    serviceIntent.putExtra("cameraType", cameraType)
    serviceIntent.putExtra("quality", intent.getStringExtra("quality"))
    serviceIntent.putExtra("micEnabled", intent.getBooleanExtra("micEnabled", true))
    serviceIntent.putExtra("duration", duration)

    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
        context.startForegroundService(serviceIntent)
    } else {
        context.startService(serviceIntent)
    }
  }
}