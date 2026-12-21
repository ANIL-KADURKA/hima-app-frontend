package com.hima.callingpoc.dfdchat;

import android.content.Context;
import com.hyphenate.EMCallBack;
import com.hyphenate.EMMessageListener;
import com.hyphenate.chat.EMClient;
import com.hyphenate.chat.EMMessage;
import com.hyphenate.chat.EMMessageBody;
import com.hyphenate.chat.EMOptions;
import com.hyphenate.chat.EMTextMessageBody;
import java.lang.reflect.Proxy;
import java.util.List;

public final class AgoraChatFeature {
  private static boolean initialized;
  private static boolean messageListenerRegistered;
  private static DfdAgoraChatCallback messageCallback;
  private static EMMessageListener nativeMessageListener;

  private AgoraChatFeature() {}

  public static void initializeAndLogin(
      Context context,
      String appId,
      String userId,
      String token,
      DfdAgoraChatCallback callback) {
    if (appId.trim().isEmpty() || userId.trim().isEmpty() || token.trim().isEmpty()) {
      callback.onError(
          "AGORA_CHAT_INVALID_CREDENTIALS", "App ID, user ID, and token are required.");
      return;
    }

    EMClient client = EMClient.getInstance();
    if (!initialized) {
      EMOptions options = new EMOptions();
      options.setAppId(appId);
      options.setAutoLogin(false);
      client.init(context.getApplicationContext(), options);
      initialized = true;
    }
    client.loginWithToken(userId, token, new EMCallBack() {
      @Override
      public void onSuccess() {
        messageCallback = callback;
        registerMessageListener(client);
        callback.onSuccess("Agora Chat login succeeded for " + userId);
      }

      @Override
      public void onError(int code, String description) {
        callback.onError(
            "AGORA_CHAT_LOGIN_FAILED",
            "Agora Chat login failed (" + code + "): " + description);
      }

      @Override
      public void onProgress(int progress, String status) {}
    });
  }

  public static void sendText(String recipientId, String text, DfdAgoraChatCallback callback) {
    EMClient client = EMClient.getInstance();
    if (!client.isConnected()) {
      callback.onError(
          "AGORA_CHAT_NOT_CONNECTED", "Log in to Agora Chat before sending messages.");
      return;
    }
    if (recipientId.trim().isEmpty() || text.trim().isEmpty()) {
      callback.onError(
          "AGORA_CHAT_INVALID_MESSAGE", "Recipient and message text are required.");
      return;
    }

    EMMessage message = EMMessage.createTxtSendMessage(text, recipientId);
    message.setMessageStatusCallback(new EMCallBack() {
      @Override
      public void onSuccess() {
        callback.onSuccess(message.getMsgId());
      }

      @Override
      public void onError(int code, String description) {
        callback.onError(
            "AGORA_CHAT_SEND_FAILED",
            "Agora Chat send failed (" + code + "): " + description);
      }

      @Override
      public void onProgress(int progress, String status) {}
    });
    client.chatManager().sendMessage(message);
  }

  public static void logout(DfdAgoraChatCallback callback) {
    EMClient client = EMClient.getInstance();
    unregisterMessageListener(client);
    if (!client.isConnected()) {
      messageCallback = null;
      callback.onSuccess(null);
      return;
    }
    client.logout(false, new EMCallBack() {
      @Override
      public void onSuccess() {
        messageCallback = null;
        callback.onSuccess(null);
      }

      @Override
      public void onError(int code, String description) {
        callback.onError(
            "AGORA_CHAT_LOGOUT_FAILED",
            "Agora Chat logout failed (" + code + "): " + description);
      }

      @Override
      public void onProgress(int progress, String status) {}
    });
  }

  private static void registerMessageListener(EMClient client) {
    if (messageListenerRegistered) return;
    nativeMessageListener = (EMMessageListener) Proxy.newProxyInstance(
        AgoraChatFeature.class.getClassLoader(),
        new Class<?>[] {EMMessageListener.class},
        (proxy, method, args) -> {
          if (method.getDeclaringClass() == Object.class) {
            if ("toString".equals(method.getName())) return "HimaAgoraChatMessageListener";
            if ("hashCode".equals(method.getName())) return System.identityHashCode(proxy);
            if ("equals".equals(method.getName())) return proxy == args[0];
          }
          if ("onMessageReceived".equals(method.getName()) && args != null && args.length == 1) {
            for (Object value : (List<?>) args[0]) {
              if (!(value instanceof EMMessage)) continue;
              EMMessage message = (EMMessage) value;
              EMMessageBody body = message.getBody();
              if (body instanceof EMTextMessageBody) {
                emitMessage(message.getFrom(), ((EMTextMessageBody) body).getMessage());
              }
            }
          }
          return null;
        });
    client.chatManager().addMessageListener(nativeMessageListener);
    messageListenerRegistered = true;
  }

  private static void unregisterMessageListener(EMClient client) {
    if (!messageListenerRegistered || nativeMessageListener == null) return;
    client.chatManager().removeMessageListener(nativeMessageListener);
    nativeMessageListener = null;
    messageListenerRegistered = false;
  }

  private static void emitMessage(String senderId, String text) {
    if (messageCallback != null) {
      messageCallback.onMessage(senderId, text);
    }
  }
}
