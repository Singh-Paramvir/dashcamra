package com.dashcamra

import android.app.*
import android.content.Context
import android.content.Intent
import android.hardware.camera2.*
import android.media.MediaRecorder
import android.media.MediaScannerConnection
import android.os.*
import android.util.Log
import androidx.core.app.NotificationCompat
import java.io.File
import android.graphics.SurfaceTexture
import android.view.Surface
import android.os.Environment

class RecordingService : Service() {

    private val TAG = "RecordingService"

    private var cameraDevice: CameraDevice? = null
    private var mediaRecorder: MediaRecorder? = null
    private var captureSession: CameraCaptureSession? = null
    private var outputFile: File? = null
    private var recordingDuration: Int = 60

    // 🔥 NEW
    private var currentCameraType: String = "back"

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {

        startForeground(1, createNotification())

        val cameraType = intent?.getStringExtra("cameraType") ?: "back"
        val quality = intent?.getStringExtra("quality") ?: "high"
        val micEnabled = intent?.getBooleanExtra("micEnabled", true) ?: true

        // 🔥 FIX: duration pehle set karo
        recordingDuration = intent?.getIntExtra("duration", 1) ?: 1

        currentCameraType = cameraType

        Log.d(TAG, "Camera: $cameraType | Quality: $quality | Mic: $micEnabled")
        Log.d(TAG, "🎯 Duration: $recordingDuration min")

        startRecording(cameraType, quality, micEnabled)

        return START_STICKY
    }

    private fun startRecording(cameraType: String, quality: String, micEnabled: Boolean) {
        try {
            val manager = getSystemService(Context.CAMERA_SERVICE) as CameraManager

            val cameraId = if (cameraType == "front") {
                manager.cameraIdList.first {
                    manager.getCameraCharacteristics(it)
                        .get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_FRONT
                }
            } else {
                manager.cameraIdList.first {
                    manager.getCameraCharacteristics(it)
                        .get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK
                }
            }

            setupMediaRecorder(quality, micEnabled)

            manager.openCamera(cameraId, object : CameraDevice.StateCallback() {

                override fun onOpened(camera: CameraDevice) {
                    cameraDevice = camera
                    startCaptureSession()
                }

                override fun onDisconnected(camera: CameraDevice) {
                    camera.close()
                }

                override fun onError(camera: CameraDevice, error: Int) {
                    Log.e(TAG, "Camera error: $error")
                    camera.close()
                }

            }, Handler(Looper.getMainLooper()))

        } catch (e: Exception) {
            Log.e(TAG, "Error starting camera", e)
        }
    }

    private fun setupMediaRecorder(quality: String, micEnabled: Boolean) {

        val dir = File(
            Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DCIM),
            "Dashcam"
        )
        if (!dir.exists()) dir.mkdirs()

        outputFile = File(dir, "video_${System.currentTimeMillis()}.mp4")

        mediaRecorder = MediaRecorder().apply {

            if (micEnabled) {
                setAudioSource(MediaRecorder.AudioSource.CAMCORDER)
            }

            setVideoSource(MediaRecorder.VideoSource.SURFACE)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)

            if (micEnabled) {
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            }

            setVideoEncoder(MediaRecorder.VideoEncoder.H264)
            setOutputFile(outputFile!!.absolutePath)

            // 🔥 QUALITY IMPROVED
            when (quality) {
                "low" -> {
                    setVideoSize(640, 480)
                    setVideoEncodingBitRate(2_000_000)
                }
                "medium" -> {
                    setVideoSize(1280, 720)
                    setVideoEncodingBitRate(6_000_000)
                }
                else -> {
                    setVideoSize(1920, 1080)
                    setVideoEncodingBitRate(12_000_000)
                }
            }

            setVideoFrameRate(30)

            // 🔥 FIX ORIENTATION
            if (currentCameraType == "front") {
                setOrientationHint(270)
            } else {
                setOrientationHint(90)
            }

            try {
                prepare()
                Log.d(TAG, "MediaRecorder prepared ✅")
            } catch (e: Exception) {
                Log.e(TAG, "MediaRecorder prepare failed ❌", e)
            }
        }
    }

    private fun startCaptureSession() {
        try {
            val recorderSurface = mediaRecorder!!.surface

            val texture = SurfaceTexture(10)
            texture.setDefaultBufferSize(1920, 1080)
            val previewSurface = Surface(texture)

            val surfaces = listOf(previewSurface, recorderSurface)

            cameraDevice?.createCaptureSession(
                surfaces,
                object : CameraCaptureSession.StateCallback() {

                    override fun onConfigured(session: CameraCaptureSession) {
                        Log.d(TAG, "✅ Session Configured")

                        captureSession = session

                        val builder = cameraDevice!!.createCaptureRequest(
                            CameraDevice.TEMPLATE_RECORD
                        )

                        builder.addTarget(previewSurface)
                        builder.addTarget(recorderSurface)

                        // 🔥 FRONT CAMERA FIX
                        if (currentCameraType == "front") {
                            builder.set(CaptureRequest.JPEG_ORIENTATION, 270)
                        }

                        session.setRepeatingRequest(
                            builder.build(),
                            null,
                            null
                        )

                        try {
                            mediaRecorder?.start()
                            Log.d(TAG, "🔥 Recording started")

                            Handler(Looper.getMainLooper()).postDelayed({
                                Log.d(TAG, "⏹ Auto stopping")
                                stopSelf()
                            }, recordingDuration * 60 * 1000L)

                        } catch (e: Exception) {
                            Log.e(TAG, "Recorder start failed ❌", e)
                        }
                    }

                    override fun onConfigureFailed(session: CameraCaptureSession) {
                        Log.e(TAG, "❌ Capture session failed")
                    }

                },
                Handler(Looper.getMainLooper())
            )

        } catch (e: Exception) {
            Log.e(TAG, "❌ Error starting session", e)
        }
    }

    private fun stopRecording() {
        try {
            captureSession?.close()
            cameraDevice?.close()

            mediaRecorder?.apply {
                stop()
                release()
            }

            outputFile?.let {
                MediaScannerConnection.scanFile(
                    this,
                    arrayOf(it.absolutePath),
                    arrayOf("video/mp4"),
                    null
                )
                Log.d(TAG, "Saved: ${it.absolutePath}")
            }

        } catch (e: Exception) {
            Log.e(TAG, "Stop error", e)
        }
    }

    override fun onDestroy() {
        stopRecording()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun createNotification(): Notification {
        val channelId = "recording_channel"

        val channel = NotificationChannel(
            channelId,
            "Recording Service",
            NotificationManager.IMPORTANCE_LOW
        )

        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(channel)

        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("Recording in progress 🎥")
            .setSmallIcon(android.R.drawable.ic_menu_camera)
            .build()
    }
}