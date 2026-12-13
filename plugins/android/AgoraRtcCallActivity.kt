package com.hima.callingpoc.dfdagorartc

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.SurfaceView
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import com.google.android.play.core.splitcompat.SplitCompat
import io.agora.rtc2.ChannelMediaOptions
import io.agora.rtc2.Constants
import io.agora.rtc2.IRtcEngineEventHandler
import io.agora.rtc2.RtcEngine
import io.agora.rtc2.video.VideoCanvas

class AgoraRtcCallActivity : Activity() {
  private var rtcEngine: RtcEngine? = null
  private lateinit var statusView: TextView
  private lateinit var microphoneButton: Button
  private lateinit var cameraButton: Button
  private lateinit var speakerButton: Button
  private lateinit var localVideoView: SurfaceView
  private lateinit var remoteVideoView: SurfaceView
  private var videoCall = false
  private var microphoneEnabled = true
  private var cameraEnabled = true
  private var speakerEnabled = true
  private var isLeaving = false
  private var isReleased = false

  override fun attachBaseContext(newBase: Context) {
    super.attachBaseContext(newBase)
    SplitCompat.installActivity(this)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    activeInstance = this
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    videoCall = intent.getStringExtra(EXTRA_CALL_TYPE) == "video"
    buildLayout()
    requestCallPermissions()
  }

  override fun onRequestPermissionsResult(
    requestCode: Int,
    permissions: Array<out String>,
    grantResults: IntArray,
  ) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults)
    if (requestCode != REQUEST_CALL_PERMISSIONS) return
    if (callPermissions().all { checkSelfPermission(it) == PackageManager.PERMISSION_GRANTED }) {
      startAgoraCall()
    } else {
      failCall("Microphone and camera permissions are required for this call.")
    }
  }

  @Deprecated("Deprecated in Android")
  override fun onBackPressed() {
    leaveCall(notifyReactNative = true)
  }

  override fun onDestroy() {
    if (!isReleased) releaseAgoraEngine()
    if (activeInstance === this) activeInstance = null
    super.onDestroy()
  }

  private fun buildLayout() {
    val root = FrameLayout(this).apply { setBackgroundColor(Color.rgb(23, 18, 27)) }
    remoteVideoView = SurfaceView(this).apply {
      visibility = if (videoCall) View.VISIBLE else View.GONE
    }
    root.addView(
      remoteVideoView,
      FrameLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      ),
    )
    localVideoView = SurfaceView(this).apply {
      visibility = if (videoCall) View.VISIBLE else View.GONE
      setZOrderMediaOverlay(true)
    }
    root.addView(
      localVideoView,
      FrameLayout.LayoutParams(dp(112), dp(168), Gravity.TOP or Gravity.END).apply {
        setMargins(0, dp(68), dp(16), 0)
      },
    )

    statusView = TextView(this).apply {
      text = "Preparing Agora call..."
      textSize = 18f
      gravity = Gravity.CENTER
      setTextColor(Color.WHITE)
    }
    root.addView(
      statusView,
      FrameLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT,
        Gravity.CENTER,
      ),
    )

    val controls = LinearLayout(this).apply {
      gravity = Gravity.CENTER
      orientation = LinearLayout.HORIZONTAL
      setBackgroundColor(Color.argb(220, 23, 18, 27))
      setPadding(dp(8), dp(8), dp(8), dp(8))
    }
    microphoneButton = controlButton("Mute") { toggleMicrophone() }
    cameraButton = controlButton("Camera off") { toggleCamera() }.apply {
      visibility = if (videoCall) View.VISIBLE else View.GONE
    }
    speakerButton = controlButton("Speaker on") { toggleSpeaker() }
    val switchCameraButton = controlButton("Flip") { switchCamera() }.apply {
      visibility = if (videoCall) View.VISIBLE else View.GONE
    }
    controls.addView(microphoneButton, weightedButtonParams())
    controls.addView(cameraButton, weightedButtonParams())
    controls.addView(speakerButton, weightedButtonParams())
    controls.addView(switchCameraButton, weightedButtonParams())
    controls.addView(
      controlButton("End") { leaveCall(notifyReactNative = true) }.apply {
        setTextColor(Color.WHITE)
        setBackgroundColor(Color.rgb(185, 28, 62))
      },
      weightedButtonParams(),
    )
    root.addView(
      controls,
      FrameLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT,
        Gravity.BOTTOM,
      ),
    )
    setContentView(root)
  }

  private fun requestCallPermissions() {
    val permissions = callPermissions()
    val missing = permissions.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
    if (missing.isEmpty()) startAgoraCall()
    else requestPermissions(missing.toTypedArray(), REQUEST_CALL_PERMISSIONS)
  }

  private fun callPermissions() = if (videoCall) {
    arrayOf(Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA)
  } else {
    arrayOf(Manifest.permission.RECORD_AUDIO)
  }

  private fun startAgoraCall() {
    val appId = intent.getStringExtra(EXTRA_APP_ID)
    val token = intent.getStringExtra(EXTRA_TOKEN)
    val channel = intent.getStringExtra(EXTRA_CHANNEL)
    val userAccount = intent.getStringExtra(EXTRA_USER_ACCOUNT)
    if (appId.isNullOrBlank() || token.isNullOrBlank() || channel.isNullOrBlank() || userAccount.isNullOrBlank()) {
      failCall("Agora call credentials are incomplete.")
      return
    }

    try {
      setStatus("Connecting to Agora...")
      val engine = RtcEngine.create(applicationContext, appId, createEventHandler())
      rtcEngine = engine
      requireSuccess(
        "set channel profile",
        engine.setChannelProfile(Constants.CHANNEL_PROFILE_COMMUNICATION),
      )
      requireSuccess("enable audio", engine.enableAudio())
      requireSuccess("set speakerphone", engine.setEnableSpeakerphone(speakerEnabled))
      if (videoCall) {
        requireSuccess("enable video", engine.enableVideo())
        requireSuccess("setup local video", setupLocalVideo())
        requireSuccess("start video preview", engine.startPreview())
      }
      val options = ChannelMediaOptions().apply {
        channelProfile = Constants.CHANNEL_PROFILE_COMMUNICATION
        clientRoleType = Constants.CLIENT_ROLE_BROADCASTER
        publishMicrophoneTrack = true
        publishCameraTrack = videoCall
        autoSubscribeAudio = true
        autoSubscribeVideo = videoCall
      }
      requireSuccess(
        "join channel",
        engine.joinChannelWithUserAccount(token, channel, userAccount, options),
      )
    } catch (error: Exception) {
      failCall(error.message ?: "Agora could not start the call.")
    }
  }

  private fun setupLocalVideo(): Int =
    rtcEngine?.setupLocalVideo(
      VideoCanvas(localVideoView, VideoCanvas.RENDER_MODE_HIDDEN, 0),
    ) ?: -1

  private fun setupRemoteVideo(uid: Int): Int =
    rtcEngine?.setupRemoteVideo(
      VideoCanvas(remoteVideoView, VideoCanvas.RENDER_MODE_HIDDEN, uid),
    ) ?: -1

  private fun createEventHandler() = object : IRtcEngineEventHandler() {
    override fun onJoinChannelSuccess(channel: String?, uid: Int, elapsed: Int) {
      runOnUiThread {
        setStatus(if (videoCall) "Connected. Waiting for the other participant..." else "Connected.")
        if (videoCall) statusView.visibility = View.GONE
        DfdAgoraRtcEventBridge.emit("joined")
      }
    }

    override fun onUserJoined(uid: Int, elapsed: Int) {
      runOnUiThread {
        if (videoCall) {
          val result = setupRemoteVideo(uid)
          if (result < 0) {
            failCall("Could not setup remote video ($result).")
            return@runOnUiThread
          }
        }
        setStatus("Connected")
        DfdAgoraRtcEventBridge.emit("remoteJoined", remoteUid = uid)
      }
    }

    override fun onUserOffline(uid: Int, reason: Int) {
      runOnUiThread {
        setStatus("The other participant left.")
        DfdAgoraRtcEventBridge.emit("remoteLeft")
      }
    }

    override fun onError(errorCode: Int) {
      runOnUiThread { failCall("Agora call error ($errorCode).") }
    }
  }

  private fun toggleMicrophone() {
    microphoneEnabled = !microphoneEnabled
    microphoneButton.text = if (microphoneEnabled) "Mute" else "Unmute"
    val code = rtcEngine?.muteLocalAudioStream(!microphoneEnabled) ?: -1
    if (code < 0) failCall("Could not change microphone state ($code).")
  }

  private fun toggleCamera() {
    cameraEnabled = !cameraEnabled
    cameraButton.text = if (cameraEnabled) "Camera off" else "Camera on"
    val code = rtcEngine?.muteLocalVideoStream(!cameraEnabled) ?: -1
    if (code < 0) failCall("Could not change camera state ($code).")
  }

  private fun toggleSpeaker() {
    speakerEnabled = !speakerEnabled
    speakerButton.text = if (speakerEnabled) "Speaker on" else "Speaker off"
    val code = rtcEngine?.setEnableSpeakerphone(speakerEnabled) ?: -1
    if (code < 0) failCall("Could not change speaker state ($code).")
  }

  private fun leaveCall(notifyReactNative: Boolean) {
    if (isLeaving) return
    isLeaving = true
    try {
      releaseAgoraEngine()
    } finally {
      if (notifyReactNative) DfdAgoraRtcEventBridge.emit("ended")
      finish()
    }
  }

  private fun failCall(message: String) {
    setStatus(message)
    DfdAgoraRtcEventBridge.emit("error", message)
  }

  private fun releaseAgoraEngine() {
    if (isReleased) return
    isReleased = true
    val engine = rtcEngine ?: return
    try {
      if (videoCall) engine.stopPreview()
      engine.leaveChannel()
    } catch (error: Exception) {
      DfdAgoraRtcEventBridge.emit(
        "error",
        "Could not release Agora call resources: ${error.message}",
      )
    } finally {
      RtcEngine.destroy()
      rtcEngine = null
    }
  }

  private fun requireSuccess(operation: String, result: Int) {
    if (result < 0) throw IllegalStateException("$operation failed ($result).")
  }

  private fun setStatus(message: String) {
    if (::statusView.isInitialized) statusView.text = message
  }

  private fun controlButton(label: String, action: () -> Unit) =
    Button(this).apply {
      text = label
      setOnClickListener { action() }
    }

  private fun weightedButtonParams() =
    LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

  companion object {
    const val EXTRA_APP_ID = "com.hima.callingpoc.dfdagorartc.APP_ID"
    const val EXTRA_TOKEN = "com.hima.callingpoc.dfdagorartc.TOKEN"
    const val EXTRA_CHANNEL = "com.hima.callingpoc.dfdagorartc.CHANNEL"
    const val EXTRA_USER_ACCOUNT = "com.hima.callingpoc.dfdagorartc.USER_ACCOUNT"
    const val EXTRA_CALL_TYPE = "com.hima.callingpoc.dfdagorartc.CALL_TYPE"

    private const val REQUEST_CALL_PERMISSIONS = 4108
    @Volatile private var activeInstance: AgoraRtcCallActivity? = null

    @JvmStatic
    fun finishFromBase(): Boolean {
      val activity = activeInstance ?: return false
      activity.runOnUiThread { activity.leaveCall(notifyReactNative = false) }
      return true
    }

    @JvmStatic
    fun setMuted(muted: Boolean): Int = activeInstance?.setMicrophoneEnabled(!muted) ?: -1

    @JvmStatic
    fun setCameraEnabled(enabled: Boolean): Int = activeInstance?.setCameraState(enabled) ?: -1

    @JvmStatic
    fun setSpeakerphone(enabled: Boolean): Int = activeInstance?.setSpeakerState(enabled) ?: -1

    @JvmStatic
    fun switchCamera(): Int = activeInstance?.switchCameraInternal() ?: -1
  }

  private fun setMicrophoneEnabled(enabled: Boolean): Int {
    microphoneEnabled = enabled
    runOnUiThread { microphoneButton.text = if (enabled) "Mute" else "Unmute" }
    return rtcEngine?.muteLocalAudioStream(!enabled) ?: -1
  }

  private fun setCameraState(enabled: Boolean): Int {
    cameraEnabled = enabled
    runOnUiThread { cameraButton.text = if (enabled) "Camera off" else "Camera on" }
    return rtcEngine?.muteLocalVideoStream(!enabled) ?: -1
  }

  private fun setSpeakerState(enabled: Boolean): Int {
    speakerEnabled = enabled
    runOnUiThread { speakerButton.text = if (enabled) "Speaker on" else "Speaker off" }
    return rtcEngine?.setEnableSpeakerphone(enabled) ?: -1
  }

  private fun switchCameraInternal(): Int = rtcEngine?.switchCamera() ?: -1
}
