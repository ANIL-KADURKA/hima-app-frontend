package com.hima.callingpoc.dfdagorartc

import android.content.Context
import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.android.play.core.splitinstall.SplitInstallManager
import com.google.android.play.core.splitinstall.SplitInstallManagerFactory
import com.google.android.play.core.splitinstall.SplitInstallRequest
import com.google.android.play.core.splitinstall.SplitInstallSessionState
import com.google.android.play.core.splitinstall.SplitInstallStateUpdatedListener
import java.lang.reflect.InvocationTargetException

object DfdAgoraRtcEventBridge {
  @Volatile private var reactContext: ReactApplicationContext? = null

  fun attach(context: ReactApplicationContext) {
    reactContext = context
  }

  fun emit(type: String, message: String? = null, remoteUid: Int? = null) {
    val context = reactContext ?: return
    context.runOnUiQueueThread {
      if (!context.hasActiveCatalystInstance()) return@runOnUiQueueThread
      val event = Arguments.createMap().apply {
        putString("type", type)
        if (message != null) putString("message", message)
        if (remoteUid != null) putInt("remoteUid", remoteUid)
      }
      context
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit(CALL_EVENT, event)
    }
  }

  private const val CALL_EVENT = "DfdAgoraRtcCallEvent"
}

class DfdAgoraRtcModule(
  private val context: ReactApplicationContext,
) : ReactContextBaseJavaModule(context) {
  private val manager: SplitInstallManager = SplitInstallManagerFactory.create(context)
  private var activeSessionId: Int? = null
  private var pendingCall: PendingCall? = null
  private var callLaunched = false

  private data class PendingCall(
    val appId: String,
    val token: String,
    val channel: String,
    val userAccount: String,
    val callType: String,
    val promise: Promise,
  )

  private val stateListener: SplitInstallStateUpdatedListener =
    SplitInstallStateUpdatedListener { state ->
      if (state.moduleNames().contains(MODULE_NAME)) {
        activeSessionId = state.sessionId()
        emitInstallState(state)
        if (state.hasTerminalStatus()) {
          manager.unregisterListener(stateListener)
          activeSessionId = null
          when (state.status()) {
            com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.INSTALLED ->
              pendingCall?.let(::launchPendingCall)
            com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.FAILED ->
              rejectPendingCall(
                "DFD_AGORA_INSTALL_FAILED",
                "Google Play could not install the Agora calling feature (error ${state.errorCode()}).",
              )
            com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.CANCELED ->
              rejectPendingCall("DFD_AGORA_INSTALL_CANCELED", "Agora feature download was canceled.")
          }
        }
      }
    }

  init {
    DfdAgoraRtcEventBridge.attach(context)
  }

  override fun getName(): String = "DfdAgoraRtc"

  @ReactMethod
  fun startCall(
    appId: String,
    token: String,
    channel: String,
    userAccount: String,
    callType: String,
    promise: Promise,
  ) {
    if (appId.isBlank() || token.isBlank() || channel.isBlank() || userAccount.isBlank()) {
      promise.reject("DFD_AGORA_INVALID_CREDENTIALS", "Agora call credentials are incomplete.")
      return
    }
    if (callType != "audio" && callType != "video") {
      promise.reject("DFD_AGORA_INVALID_CALL_TYPE", "Call type must be audio or video.")
      return
    }
    if (pendingCall != null || callLaunched) {
      promise.reject("DFD_AGORA_CALL_ACTIVE", "An Agora call is already opening or active.")
      return
    }

    val request = PendingCall(appId, token, channel, userAccount, callType, promise)
    if (manager.installedModules.contains(MODULE_NAME)) {
      launchPendingCall(request)
      return
    }

    pendingCall = request
    manager.registerListener(stateListener)
    manager.startInstall(
      SplitInstallRequest.newBuilder().addModule(MODULE_NAME).build(),
    ).addOnSuccessListener { sessionId ->
      activeSessionId = sessionId
    }.addOnFailureListener { error ->
      manager.unregisterListener(stateListener)
      activeSessionId = null
      rejectPendingCall("DFD_AGORA_INSTALL_FAILED", error.message ?: "Agora feature installation failed.")
    }
  }

  @ReactMethod
  fun cancelInstall(promise: Promise) {
    val sessionId = activeSessionId
    if (sessionId == null) {
      promise.reject("DFD_AGORA_NO_ACTIVE_INSTALL", "There is no active Agora feature download.")
      return
    }
    manager.cancelInstall(sessionId)
      .addOnSuccessListener { promise.resolve(true) }
      .addOnFailureListener { error ->
        promise.reject("DFD_AGORA_CANCEL_FAILED", error.message, error)
      }
  }

  @ReactMethod
  fun closeCall(promise: Promise) {
    invokeFeature("closeCall", emptyArray(), emptyArray(), promise)
  }

  @ReactMethod
  fun setMuted(muted: Boolean, promise: Promise) {
    invokeFeature(
      "setMuted",
      arrayOf(Boolean::class.javaPrimitiveType!!),
      arrayOf(muted),
      promise,
    )
  }

  @ReactMethod
  fun setCameraEnabled(enabled: Boolean, promise: Promise) {
    invokeFeature(
      "setCameraEnabled",
      arrayOf(Boolean::class.javaPrimitiveType!!),
      arrayOf(enabled),
      promise,
    )
  }

  @ReactMethod
  fun setSpeakerphone(enabled: Boolean, promise: Promise) {
    invokeFeature(
      "setSpeakerphone",
      arrayOf(Boolean::class.javaPrimitiveType!!),
      arrayOf(enabled),
      promise,
    )
  }

  @ReactMethod
  fun switchCamera(promise: Promise) {
    invokeFeature("switchCamera", emptyArray(), emptyArray(), promise)
  }

  @ReactMethod
  fun addListener(eventName: String) = Unit

  @ReactMethod
  fun removeListeners(count: Int) = Unit

  private fun launchPendingCall(request: PendingCall) {
    if (pendingCall !== request && pendingCall != null) return
    pendingCall = null
    try {
      val activity = context.currentActivity
        ?: throw IllegalStateException("Open the app before starting an Agora call.")
      invokeFeature(
        "openCall",
        arrayOf(
          String::class.java,
          String::class.java,
          String::class.java,
          String::class.java,
          String::class.java,
        ),
        arrayOf(request.appId, request.token, request.channel, request.userAccount, request.callType),
        activity,
      )
      callLaunched = true
      request.promise.resolve(null)
    } catch (error: InvocationTargetException) {
      val cause = error.cause ?: error
      request.promise.reject("DFD_AGORA_OPEN_CALL_FAILED", cause.message, cause)
    } catch (error: ReflectiveOperationException) {
      request.promise.reject("DFD_AGORA_LOAD_FAILED", error.message, error)
    } catch (error: IllegalStateException) {
      request.promise.reject("DFD_AGORA_OPEN_CALL_FAILED", error.message, error)
    }
  }

  private fun rejectPendingCall(code: String, message: String) {
    val request = pendingCall ?: return
    pendingCall = null
    request.promise.reject(code, message)
  }

  private fun invokeFeature(
    methodName: String,
    parameterTypes: Array<Class<*>>,
    arguments: Array<Any>,
    promise: Promise,
    invocationContext: Context = context,
  ) {
    try {
      val result = invokeFeature(methodName, parameterTypes, arguments, invocationContext)
      if (methodName == "closeCall") callLaunched = false
      promise.resolve(result)
    } catch (error: InvocationTargetException) {
      val cause = error.cause ?: error
      promise.reject("DFD_AGORA_CALL_ACTION_FAILED", cause.message, cause)
    } catch (error: ReflectiveOperationException) {
      promise.reject("DFD_AGORA_LOAD_FAILED", error.message, error)
    } catch (error: IllegalStateException) {
      promise.reject("DFD_AGORA_CALL_ACTION_FAILED", error.message, error)
    }
  }

  private fun invokeFeature(
    methodName: String,
    parameterTypes: Array<Class<*>>,
    arguments: Array<Any>,
    invocationContext: Context,
  ): Any? {
    val featureClass = loadFeatureClass()
    val method = featureClass.getMethod(
      methodName,
      *arrayOf(Context::class.java, *parameterTypes),
    )
    return method.invoke(null, *arrayOf(invocationContext, *arguments))
  }

  private fun loadFeatureClass(): Class<*> {
    if (!manager.installedModules.contains(MODULE_NAME)) {
      throw IllegalStateException("The Agora calling feature is not installed.")
    }
    val featureContext = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      context.createContextForSplit(MODULE_NAME)
    } else {
      context
    }
    return featureContext.classLoader.loadClass(FEATURE_CLASS_NAME)
  }

  private fun emitInstallState(state: SplitInstallSessionState) {
    val event: WritableMap = Arguments.createMap().apply {
      putString("status", state.status().toString())
      putInt("errorCode", state.errorCode())
      putDouble("bytesDownloaded", state.bytesDownloaded().toDouble())
      putDouble("totalBytesToDownload", state.totalBytesToDownload().toDouble())
    }
    context
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(INSTALL_EVENT, event)
  }

  private fun SplitInstallSessionState.hasTerminalStatus(): Boolean =
    status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.INSTALLED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.FAILED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.CANCELED

  private companion object {
    const val MODULE_NAME = "feature_agora_rtc"
    const val FEATURE_CLASS_NAME = "com.hima.callingpoc.dfdagorartc.AgoraRtcFeature"
    const val INSTALL_EVENT = "DfdAgoraRtcInstallState"
  }
}
