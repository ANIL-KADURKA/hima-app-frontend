package com.hima.callingpoc.dfddaily

import android.app.Activity
import android.content.Context
import android.content.Intent

object DailyFeature {
  @JvmStatic
  fun closeCall(context: Context): Boolean = DailyCallActivity.finishFromBase()

  @JvmStatic
  fun openCall(context: Context, roomUrl: String) {
    val intent = Intent(context, DailyCallActivity::class.java)
      .putExtra(DailyCallActivity.EXTRA_ROOM_URL, roomUrl)
    if (context !is Activity) {
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    context.startActivity(intent)
  }
}
