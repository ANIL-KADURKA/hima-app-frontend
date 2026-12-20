package com.hima.callingpoc.dfdchat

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
import java.util.concurrent.atomic.AtomicReference

class DfdAgoraChatModule(context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  private val manager: SplitInstallManager = SplitInstallManagerFactory.create(context)
  private var activeSessionId: Int? = null

  private val stateListener: SplitInstallStateUpdatedListener =
    SplitInstallStateUpdatedListener { state ->
    if (state.moduleNames().contains(MODULE_NAME)) {
      emitState(state)
      if (state.hasTerminalStatus()) {
        manager.unregisterListener(stateListener)
        activeSessionId = null
      }
    }
  }

  override fun getName(): String = "DfdAgoraChat"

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
        promise.reject("DFD_CHAT_INSTALL_FAILED", error.message, error)
      }
  }

  @ReactMethod
  fun cancel(promise: Promise) {
    val sessionId = activeSessionId
    if (sessionId == null) {
      promise.reject("DFD_CHAT_NO_ACTIVE_INSTALL", "There is no active Agora Chat installation.")
      return
    }
    manager.cancelInstall(sessionId)
      .addOnSuccessListener { promise.resolve(true) }
      .addOnFailureListener { error ->
        promise.reject("DFD_CHAT_CANCEL_FAILED", error.message, error)
      }
  }

  @ReactMethod
  fun login(appId: String, userId: String, token: String, promise: Promise) {
    invokeFeature(
      "initializeAndLogin",
      arrayOf(
        Context::class.java,
        String::class.java,
        String::class.java,
        String::class.java,
        DfdAgoraChatCallback::class.java,
      ),
      arrayOf(reactApplicationContext, appId, userId, token, promiseCallback(promise, true)),
      promise,
    )
  }

  @ReactMethod
  fun sendText(recipientId: String, text: String, promise: Promise) {
    invokeFeature(
      "sendText",
      arrayOf(String::class.java, String::class.java, DfdAgoraChatCallback::class.java),
      arrayOf(recipientId, text, promiseCallback(promise)),
      promise,
    )
  }

  @ReactMethod
  fun logout(promise: Promise) {
    invokeFeature(
      "logout",
      arrayOf(DfdAgoraChatCallback::class.java),
      arrayOf(promiseCallback(promise)),
      promise,
    )
  }

  @ReactMethod
  fun addListener(eventName: String) = Unit

  @ReactMethod
  fun removeListeners(count: Int) = Unit

  private fun invokeFeature(
    methodName: String,
    parameterTypes: Array<Class<*>>,
    arguments: Array<out Any>,
    promise: Promise,
  ) {
    if (!manager.installedModules.contains(MODULE_NAME)) {
      promise.reject("DFD_CHAT_NOT_INSTALLED", "Download the Agora Chat feature first.")
      return
    }
    try {
      val featureClass = loadFeatureClass()
      featureClass.getMethod(methodName, *parameterTypes).invoke(null, *arguments)
    } catch (error: InvocationTargetException) {
      val cause = error.cause ?: error
      promise.reject("DFD_CHAT_INVOKE_FAILED", cause.message, cause)
    } catch (error: ReflectiveOperationException) {
      promise.reject("DFD_CHAT_LOAD_FAILED", error.message, error)
    } catch (error: IllegalStateException) {
      promise.reject("DFD_CHAT_LOAD_FAILED", error.message, error)
    } catch (error: IllegalArgumentException) {
      promise.reject("DFD_CHAT_LOAD_FAILED", error.message, error)
    }
  }

  private fun loadFeatureClass(): Class<*> {
    val featureContext = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      reactApplicationContext.createContextForSplit(MODULE_NAME)
    } else {
      reactApplicationContext
    }
    return featureContext.classLoader.loadClass(FEATURE_CLASS_NAME)
  }

  private fun promiseCallback(promise: Promise, forwardMessages: Boolean = false) =
    object : DfdAgoraChatCallback {
      private val pendingPromise = AtomicReference(promise)

      override fun onSuccess(value: String?) {
        pendingPromise.getAndSet(null)?.resolve(value)
      }

      override fun onError(code: String, message: String) {
        pendingPromise.getAndSet(null)?.reject(code, message)
      }

      override fun onMessage(senderId: String, text: String) {
        if (!forwardMessages) return
        val event: WritableMap = Arguments.createMap().apply {
          putString("senderId", senderId)
          putString("text", text)
        }
        reactApplicationContext
          .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
          .emit("DfdAgoraChatMessage", event)
      }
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
      .emit("DfdAgoraChatInstallState", event)
  }

  private fun SplitInstallSessionState.hasTerminalStatus(): Boolean =
    status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.INSTALLED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.FAILED ||
      status() == com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus.CANCELED

  private companion object {
    const val MODULE_NAME = "feature_agora_chat"
    const val FEATURE_CLASS_NAME = "com.hima.callingpoc.dfdchat.AgoraChatFeature"
  }
}
