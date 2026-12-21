package com.hima.callingpoc.dfdagorartc

import android.app.Activity
import android.content.Context
import android.content.Intent

object AgoraRtcFeature {
  @JvmStatic
  fun openCall(
    context: Context,
    appId: String,
    token: String,
    channel: String,
    userAccount: String,
    callType: String,
  ) {
    val intent = Intent(context, AgoraRtcCallActivity::class.java)
      .putExtra(AgoraRtcCallActivity.EXTRA_APP_ID, appId)
      .putExtra(AgoraRtcCallActivity.EXTRA_TOKEN, token)
      .putExtra(AgoraRtcCallActivity.EXTRA_CHANNEL, channel)
      .putExtra(AgoraRtcCallActivity.EXTRA_USER_ACCOUNT, userAccount)
      .putExtra(AgoraRtcCallActivity.EXTRA_CALL_TYPE, callType)
    if (context !is Activity) intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(intent)
  }

  @JvmStatic
  fun closeCall(context: Context): Boolean = AgoraRtcCallActivity.finishFromBase()

  @JvmStatic
  fun setMuted(context: Context, muted: Boolean): Int =
    AgoraRtcCallActivity.setMuted(muted)

  @JvmStatic
  fun setCameraEnabled(context: Context, enabled: Boolean): Int =
    AgoraRtcCallActivity.setCameraEnabled(enabled)

  @JvmStatic
  fun setSpeakerphone(context: Context, enabled: Boolean): Int =
    AgoraRtcCallActivity.setSpeakerphone(enabled)

  @JvmStatic
  fun switchCamera(context: Context): Int = AgoraRtcCallActivity.switchCamera()
}
