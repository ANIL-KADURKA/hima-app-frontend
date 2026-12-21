package com.hima.callingpoc.dfdchat;

public interface DfdAgoraChatCallback {
  void onSuccess(String value);

  void onError(String code, String message);

  void onMessage(String senderId, String text);
}
