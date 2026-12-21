package com.hima.callingpoc.dfddaily

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Bundle
import android.text.InputType
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import co.daily.CallClient
import co.daily.CallClientListener
import co.daily.model.Participant
import co.daily.model.ParticipantId
import co.daily.model.ParticipantLeftReason
import co.daily.model.Recipient
import co.daily.view.VideoView
import com.google.android.play.core.splitcompat.SplitCompat
import org.json.JSONException
import org.json.JSONObject

class DailyCallActivity : Activity() {
  private lateinit var statusView: TextView
  private lateinit var videoContainer: LinearLayout
  private lateinit var messagesContainer: LinearLayout
  private lateinit var messagesScroll: ScrollView
  private lateinit var messageInput: EditText
  private lateinit var sendButton: Button
  private lateinit var muteButton: Button
  private lateinit var cameraButton: Button
  private lateinit var leaveButton: Button
  private lateinit var callClient: CallClient

  private val videoViews = mutableMapOf<ParticipantId, VideoView>()
  private var microphoneEnabled = true
  private var cameraEnabled = true
  private var isLeaving = false
  private var isReleased = false
  private var notifyReactNativeOnLeave = true

  override fun attachBaseContext(newBase: Context) {
    super.attachBaseContext(newBase)
    SplitCompat.installActivity(this)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    activeInstance = this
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
    if (requiredPermissions.all { checkSelfPermission(it) == PackageManager.PERMISSION_GRANTED }) {
      joinCall()
    } else {
      setStatus("Camera and microphone permissions are needed to join this video call.")
      DfdDailyCallEventBridge.emit("error", "Camera and microphone permissions are required.")
    }
  }

  @Deprecated("Deprecated in Android")
  override fun onBackPressed() {
    leaveCall()
  }

  override fun onDestroy() {
    if (activeInstance === this) activeInstance = null
    if (::callClient.isInitialized && !isReleased) {
      if (isLeaving) {
        releaseCall()
      } else {
        isLeaving = true
        callClient.leave {
          releaseCall()
          if (notifyReactNativeOnLeave) DfdDailyCallEventBridge.emit("ended")
        }
      }
    }
    super.onDestroy()
  }

  private fun buildLayout() {
    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(dp(16), dp(12), dp(16), dp(12))
      setBackgroundColor(Color.WHITE)
    }

    root.addView(
      TextView(this).apply {
        text = "Daily on-demand call"
        textSize = 20f
        setTextColor(Color.BLACK)
      },
    )

    statusView = TextView(this).apply {
      text = "Preparing Daily call..."
      setTextColor(Color.DKGRAY)
      setPadding(0, dp(8), 0, dp(8))
    }
    root.addView(statusView)

    val controls = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
    }
    muteButton = Button(this).apply {
      text = "Mute"
      isEnabled = false
      setOnClickListener { toggleMicrophone() }
    }
    cameraButton = Button(this).apply {
      text = "Camera off"
      isEnabled = false
      setOnClickListener { toggleCamera() }
    }
    leaveButton = Button(this).apply {
      text = "Leave"
      setOnClickListener { leaveCall() }
    }
    controls.addView(muteButton, weightedButtonParams())
    controls.addView(cameraButton, weightedButtonParams())
    controls.addView(leaveButton, weightedButtonParams())
    root.addView(controls)

    videoContainer = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.BLACK)
    }
    root.addView(
      ScrollView(this).apply {
        addView(videoContainer)
      },
      LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f),
    )

    root.addView(
      TextView(this).apply {
        text = "In-call messages (visible only to current participants)"
        setTextColor(Color.BLACK)
        setPadding(0, dp(8), 0, dp(4))
      },
    )
    messagesContainer = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
    }
    messagesScroll = ScrollView(this).apply {
      addView(messagesContainer)
    }
    root.addView(
      messagesScroll,
      LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(116)),
    )

    val composer = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
    }
    messageInput = EditText(this).apply {
      hint = "Message"
      inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE
      maxLines = 2
    }
    composer.addView(
      messageInput,
      LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f),
    )
    sendButton = Button(this).apply {
      text = "Send"
      isEnabled = false
      setOnClickListener { sendMessage() }
    }
    composer.addView(sendButton)
    root.addView(composer)
    setContentView(root)
  }

  private fun requestCallPermissions() {
    val missingPermissions = requiredPermissions.filter {
      checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED
    }
    if (missingPermissions.isEmpty()) {
      joinCall()
    } else {
      requestPermissions(missingPermissions.toTypedArray(), REQUEST_CALL_PERMISSIONS)
    }
  }

  private fun joinCall() {
    val roomUrl = intent.getStringExtra(EXTRA_ROOM_URL)
    if (roomUrl.isNullOrBlank()) {
      setStatus("Daily room URL was not provided.")
      return
    }

    setStatus("Joining Daily room...")
    callClient = CallClient(applicationContext)
    callClient.addListener(object : CallClientListener {
      override fun onParticipantJoined(participant: Participant) {
        runOnUiThread { updateParticipantVideo(participant) }
      }

      override fun onParticipantUpdated(participant: Participant) {
        runOnUiThread { updateParticipantVideo(participant) }
      }

      override fun onParticipantLeft(participant: Participant, reason: ParticipantLeftReason) {
        runOnUiThread {
          videoViews.remove(participant.id)?.let(videoContainer::removeView)
        }
      }

      override fun onAppMessage(message: String, from: ParticipantId) {
        val parsed = try {
          JSONObject(message)
        } catch (error: JSONException) {
          setStatus("Could not read an incoming Daily in-call message.")
          return
        }
        if (parsed.optString("type") != CHAT_MESSAGE_TYPE) return
        val text = parsed.optString("text").trim()
        if (text.isEmpty()) return
        runOnUiThread { appendMessage(from.toString(), text) }
      }

      override fun onError(message: String) {
        setStatus("Daily call error: $message")
        DfdDailyCallEventBridge.emit("error", message)
      }
    })

    callClient.join(url = roomUrl) { result ->
      val errorMessage = result.error?.msg
      if (errorMessage != null) {
        setStatus("Could not join Daily room: $errorMessage")
      } else {
        setStatus("Connected to Daily room.")
        DfdDailyCallEventBridge.emit("joined")
        runOnUiThread {
          muteButton.isEnabled = true
          cameraButton.isEnabled = true
          sendButton.isEnabled = true
        }
      }
    }
  }

  private fun updateParticipantVideo(participant: Participant) {
    val videoView = videoViews.getOrPut(participant.id) {
      VideoView(this).also { view ->
        videoContainer.addView(
          view,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            dp(220),
          ).apply {
            bottomMargin = dp(8)
          },
        )
      }
    }
    videoView.track = participant.media?.camera?.track
  }

  private fun toggleMicrophone() {
    microphoneEnabled = !microphoneEnabled
    muteButton.text = if (microphoneEnabled) "Mute" else "Unmute"
    callClient.setInputsEnabled(microphone = microphoneEnabled) { result ->
      result.error?.let { setStatus("Could not change microphone: ${it.msg}") }
    }
  }

  private fun toggleCamera() {
    cameraEnabled = !cameraEnabled
    cameraButton.text = if (cameraEnabled) "Camera off" else "Camera on"
    callClient.setInputsEnabled(camera = cameraEnabled) { result ->
      result.error?.let { setStatus("Could not change camera: ${it.msg}") }
    }
  }

  private fun sendMessage() {
    val text = messageInput.text.toString().trim()
    if (text.isEmpty()) {
      setStatus("Enter a message before sending.")
      return
    }

    val payload = JSONObject()
      .put("type", CHAT_MESSAGE_TYPE)
      .put("text", text)
      .toString()
    if (payload.toByteArray(Charsets.UTF_8).size > MAX_APP_MESSAGE_BYTES) {
      setStatus("Daily in-call messages must be no larger than 4 KB.")
      return
    }

    callClient.sendAppMessage(payload, Recipient.All) { result ->
      val errorMessage = result.error?.msg
      runOnUiThread {
        if (errorMessage != null) {
          statusView.text = "Message was not sent: $errorMessage"
        } else {
          appendMessage("Me", text)
          messageInput.text.clear()
        }
      }
    }
  }

  private fun appendMessage(sender: String, text: String) {
    messagesContainer.addView(
      TextView(this).apply {
        this.text = "$sender: $text"
        setTextColor(Color.DKGRAY)
        setPadding(0, dp(2), 0, dp(2))
      },
    )
    messagesScroll.post { messagesScroll.fullScroll(View.FOCUS_DOWN) }
  }

  private fun leaveCall(notifyReactNative: Boolean = true) {
    if (!::callClient.isInitialized) {
      if (notifyReactNative) DfdDailyCallEventBridge.emit("ended")
      finish()
      return
    }
    if (isLeaving) return
    isLeaving = true
    notifyReactNativeOnLeave = notifyReactNative
    leaveButton.isEnabled = false
    callClient.leave { result ->
      val errorMessage = result.error?.msg
      if (errorMessage != null) setStatus("Error leaving Daily call: $errorMessage")
      runOnUiThread {
        releaseCall()
        if (notifyReactNativeOnLeave) DfdDailyCallEventBridge.emit("ended")
        finish()
      }
    }
  }

  private fun releaseCall() {
    if (isReleased || !::callClient.isInitialized) return
    isReleased = true
    callClient.release()
  }

  private fun setStatus(message: String) {
    runOnUiThread {
      if (::statusView.isInitialized) statusView.text = message
    }
  }

  private fun finishFromReactNative() {
    runOnUiThread { leaveCall(notifyReactNative = false) }
  }

  private fun weightedButtonParams() =
    LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

  companion object {
    const val EXTRA_ROOM_URL = "com.hima.callingpoc.dfddaily.ROOM_URL"
    private const val REQUEST_CALL_PERMISSIONS = 4107
    private const val CHAT_MESSAGE_TYPE = "hima-daily-chat"
    private const val MAX_APP_MESSAGE_BYTES = 4 * 1024
    private val requiredPermissions = arrayOf(
      Manifest.permission.CAMERA,
      Manifest.permission.RECORD_AUDIO,
    )
    @Volatile private var activeInstance: DailyCallActivity? = null

    @JvmStatic
    fun finishFromBase(): Boolean {
      val activity = activeInstance ?: return false
      activity.finishFromReactNative()
      return true
    }
  }
}
