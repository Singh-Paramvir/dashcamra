package com.dashcamra

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings
import android.util.Log
import com.facebook.react.bridge.*

class RecordingModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val TAG = "RecordingModule"

    override fun getName(): String {
        return "RecordingModule"
    }

    // ▶️ START RECORDING
    @ReactMethod
    fun startRecordingWithConfig(options: ReadableMap, promise: Promise) {
        try {
            val intent = Intent(reactContext, RecordingService::class.java)

            intent.putExtra("cameraType", options.getString("cameraType") ?: "back")
            intent.putExtra("quality", options.getString("quality") ?: "high")
            intent.putExtra("micEnabled", options.getBoolean("micEnabled"))

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                reactContext.startForegroundService(intent)
            } else {
                reactContext.startService(intent)
            }

            promise.resolve("Recording Started")

        } catch (e: Exception) {
            promise.reject("START_ERROR", e)
        }
    }

    // ⏹ STOP
    @ReactMethod
    fun stopRecording(promise: Promise) {
        try {
            val intent = Intent(reactContext, RecordingService::class.java)
            reactContext.stopService(intent)
            promise.resolve("Stopped")
        } catch (e: Exception) {
            promise.reject("STOP_ERROR", e)
        }
    }

    // 🔐 PERMISSION
    @ReactMethod
    fun requestExactAlarmPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
            reactContext.startActivity(intent)
        }
    }

    @ReactMethod
    fun canScheduleExactAlarms(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val alarmManager =
                reactContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            promise.resolve(alarmManager.canScheduleExactAlarms())
        } else {
            promise.resolve(true)
        }
    }

    // ⏰ SCHEDULE
    @ReactMethod
    fun scheduleRecording(timestamp: Double, options: ReadableMap, promise: Promise) {
        try {
            val context = reactContext

            val intent = Intent(context, RecordingReceiver::class.java)

            intent.putExtra("cameraType", options.getString("cameraType") ?: "back")
            intent.putExtra("quality", options.getString("quality") ?: "high")
            intent.putExtra("micEnabled", options.getBoolean("micEnabled"))
            intent.putExtra("duration", options.getInt("duration"))

            val pendingIntent = PendingIntent.getBroadcast(
                context,
                System.currentTimeMillis().toInt(),
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

            Log.d(TAG, "📅 Time: " + java.util.Date(timestamp.toLong()))

            alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                timestamp.toLong(),
                pendingIntent
            )

            promise.resolve("Scheduled")

        } catch (e: Exception) {
            Log.e(TAG, "Schedule error", e)
            promise.reject("ERROR", e)
        }
    }
}