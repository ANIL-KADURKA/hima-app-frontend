package com.hima.callingpoc.dfddaily

import android.content.Context
import android.net.Uri
import android.os.Build
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.android.play.core.splitinstall.SplitInstallManager
import com.google.android.play.core.splitinstall.SplitInstallManagerFactory
import com.google.android.play.core.splitinstall.SplitInstallRequest
import com.google.android.play.core.splitinstall.SplitInstallSessionState
import com.google.android.play.core.splitinstall.SplitInstallStateUpdatedListener
import java.lang.reflect.InvocationTargetException

object DfdDailyCallEventBridge {
  @Volatile private var reactContext: ReactApplicationContext? = null

  fun attach(context: ReactApplicationContext) {
    reactContext = context
  }

  fun emit(type: String, message: String? = null) {
    val context = reactContext ?: return
    context.runOnUiQueueThread {
      if (!context.hasActiveCatalystInstance()) return@runOnUiQueueThread
      val event = Arguments.createMap().apply {
        putString("type", type)
        if (message != null) putString("message", message)
      }
      context
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        .emit(CALL_EVENT, event)
    }
  }

  private const val CALL_EVENT = "DfdDailyCallEvent"
}

class DfdDailyModule(context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  private val manager: SplitInstallManager = SplitInstallManagerFactory.create(context)
  private var activeSessionId: Int? = null

  private val stateListener: SplitInstallStateUpdatedListener =
    SplitInstallStateUpdatedListener { state ->
      if (state.moduleNames().contains(MODULE_NAME)) {
        activeSessionId = state.sessionId()
        emitState(state)
        if (state.hasTerminalStatus()) {
          manager.unregisterListener(stateListener)
          activeSessionId = null
        }
      }
    }

  init {
    DfdDailyCallEventBridge.attach(context)
  }

  override fun getName(): String = "DfdDaily"

  @ReactMethod
  fun isInstalled(promise: Promise) {
    promise.resolve(manager.installedModules.contains(MODULE_NAME))
  }

  @ReactMethod
  fun install(promise: Promise) {
    if (manager.installedModules.contains(MODULE_NAME)) {
      promise.resolve(null)
      return
    }
    if (activeSessionId != null) {
      promise.resolve(activeSessionId)
      return
    }

    manager.registerListener(stateListener)
    val request = SplitInstallRequest.newBuilder().addModule(MODULE_NAME).build()
    manager.startInstall(request)
      .addOnSuccessListener { sessionId ->
        activeSessionId = sessionId
        promise.resolve(sessionId)
      }
      .addOnFailureListener { error ->
        manager.unregisterListener(stateListener)
        promise.reject("DFD_DAILY_INSTALL_FAILED", error.message, error)
      }
  }

  @ReactMethod
  fun cancel(promise: Promise) {
    val sessionId = activeSessionId
    if (sessionId == null) {
      promise.reject("DFD_DAILY_NO_ACTIVE_INSTALL", "There is no active Daily feature install.")
      return
    }
    manager.cancelInstall(sessionId)
      .addOnSuccessListener { promise.resolve(true) }
      .addOnFailureListener { error ->
        promise.reject("DFD_DAILY_CANCEL_FAILED", error.message, error)
      }
  }

  @ReactMethod
  fun openCall(roomUrl: String, promise: Promise) {
    val uri = Uri.parse(roomUrl.trim())
    if (uri.scheme != "https" || uri.host.isNullOrBlank()) {
      promise.reject("DFD_DAILY_INVALID_ROOM_URL", "Enter a valid HTTPS Daily room URL.")
      return
    }
    if (!manager.installedModules.contains(MODULE_NAME)) {
      promise.reject("DFD_DAILY_NOT_INSTALLED", "Download the Daily feature before opening a call.")
      return
    }

    try {
      val featureClass = loadFeatureClass()
      featureClass
        .getMethod("openCall", Context::class.java, String::class.java)
        .invoke(null, reactApplicationContext, uri.toString())
      promise.resolve(null)
    } catch (error: InvocationTargetException) {
      val cause = error.cause ?: error
      promise.reject("DFD_DAILY_OPEN_CALL_FAILED", cause.message, cause)
    } catch (error: ReflectiveOperationException) {
      promise.reject("DFD_DAILY_LOAD_FAILED", error.message, error)
    } catch (error: IllegalStateException) {
      promise.reject("DFD_DAILY_OPEN_CALL_FAILED", error.message, error)
    } catch (error: IllegalArgumentException) {
      promise.reject("DFD_DAILY_OPEN_CALL_FAILED", error.message, error)
    }
  }

  @ReactMethod
  fun closeCall(promise: Promise) {
    if (!manager.installedModules.contains(MODULE_NAME)) {
      promise.resolve(false)
      return
    }
    try {
      val featureClass = loadFeatureClass()
      val closed = featureClass
        .getMethod("closeCall", Context::class.java)
        .invoke(null, reactApplicationContext) as Boolean
      promise.resolve(closed)
    } catch (error: InvocationTargetException) {
      val cause = error.cause ?: error
      promise.reject("DFD_DAILY_CLOSE_CALL_FAILED", cause.message, cause)
    } catch (error: ReflectiveOperationException) {
      promise.reject("DFD_DAILY_LOAD_FAILED", error.message, error)
    }
  }

  @ReactMethod
  fun addListener(eventName: String) = Unit

  @ReactMethod
  fun removeListeners(count: Int) = Unit

  private fun loadFeatureClass(): Class<*> {
    val featureContext = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      reactApplicationContext.createContextForSplit(MODULE_NAME)
    } else {
      reactApplicationContext
    }
    return featureContext.classLoader.loadClass(FEATURE_CLASS_NAME)
  }

  private fun emitState(state: SplitInstallSessionState) {
    val event: WritableMap = Arguments.createMap().apply {
      putInt("sessionId", state.sessionId())
      putString("status", state.status().toString())
      putInt("errorCode", state.errorCode())
      putLong("bytesDownloaded", state.bytesDownloaded())
      putLong("totalBytesToDownload", state.totalBytesToDownload())
    }
    reactApplicationContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit("DfdDailyInstallState", event)
  }

  private fun SplitInstallSessionState.hasTerminalStatus(): Boolean =
    status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.INSTALLED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.FAILED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.CANCELED

  private companion object {
    const val MODULE_NAME = "feature_daily"
    const val FEATURE_CLASS_NAME = "com.hima.callingpoc.dfddaily.DailyFeature"
  }
}
