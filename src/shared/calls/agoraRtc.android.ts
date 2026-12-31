import { i18n } from '@/shared/i18n';
import { NativeEventEmitter, NativeModules, PermissionsAndroid } from 'react-native';

import type { CallCredentials } from '@/shared/calls/api/callSessionApi';
import type { CallProviderEvents, CallProviderHandle } from '@/shared/calls/agoraRtc';

type DfdAgoraRtcInstallState = {
  status: string;
  bytesDownloaded: number;
  totalBytesToDownload: number;
};

type DfdAgoraRtcCallEvent = {
  type: 'joined' | 'remoteJoined' | 'remoteLeft' | 'error' | 'ended';
  message?: string;
  remoteUid?: number;
};

type DfdAgoraRtcNativeModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  startCall: (
    appId: string,
    token: string,
    channel: string,
    userAccount: string,
    callType: 'audio' | 'video',
  ) => Promise<void>;
  cancelInstall: () => Promise<boolean>;
  closeCall: () => Promise<void>;
  setMuted: (muted: boolean) => Promise<number>;
  setCameraEnabled: (enabled: boolean) => Promise<number>;
  setSpeakerphone: (enabled: boolean) => Promise<number>;
  switchCamera: () => Promise<number>;
};

type DfdDailyNativeModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  install: () => Promise<number | null>;
  cancel: () => Promise<boolean>;
  openCall: (roomUrl: string) => Promise<void>;
  closeCall: () => Promise<boolean>;
};

type DfdDailyInstallState = {
  status: string;
  bytesDownloaded: number;
  totalBytesToDownload: number;
};

type DfdDailyCallEvent = {
  type: 'joined' | 'error' | 'ended';
  message?: string;
};

type DfdAgoraRtcEventMap = {
  DfdAgoraRtcInstallState: [DfdAgoraRtcInstallState];
  DfdAgoraRtcCallEvent: [DfdAgoraRtcCallEvent];
};

type DfdDailyEventMap = {
  DfdDailyInstallState: [DfdDailyInstallState];
  DfdDailyCallEvent: [DfdDailyCallEvent];
};

const CALL_PROVIDER = process.env.EXPO_PUBLIC_CALL_PROVIDER ?? 'agora';
const DAILY_ROOM_URL = process.env.EXPO_PUBLIC_DAILY_ROOM_URL?.trim();
const dfdAgoraRtc = NativeModules.DfdAgoraRtc as DfdAgoraRtcNativeModule | undefined;
const dfdDaily = NativeModules.DfdDaily as DfdDailyNativeModule | undefined;

function getNativeModule(): DfdAgoraRtcNativeModule {
  if (!dfdAgoraRtc) {
    throw new Error('The Android on-demand Agora calling module is not available.');
  }
  return dfdAgoraRtc;
}

async function requestMediaPermissions(callType: 'audio' | 'video'): Promise<void> {
  const permissions =
    callType === 'video'
      ? [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, PermissionsAndroid.PERMISSIONS.CAMERA]
      : [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
  const results = await PermissionsAndroid.requestMultiple(permissions);
  if (
    !permissions.every((permission) => results[permission] === PermissionsAndroid.RESULTS.GRANTED)
  ) {
    throw new Error(i18n.t('calls.permissionDenied'));
  }
}

async function connectAgoraRtc(
  credentials: CallCredentials,
  events: CallProviderEvents,
  signal?: AbortSignal,
): Promise<CallProviderHandle> {
  await requestMediaPermissions(credentials.call.callType);
  if (signal?.aborted) throw new Error(i18n.t('calls.setupCancelled'));
  const nativeModule = getNativeModule();
  const emitter = new NativeEventEmitter<DfdAgoraRtcEventMap>(nativeModule);
  const installSubscription = emitter.addListener(
    'DfdAgoraRtcInstallState',
    (progress: DfdAgoraRtcInstallState) => events.onInstallProgress(progress),
  );
  const callSubscription = emitter.addListener(
    'DfdAgoraRtcCallEvent',
    (event: DfdAgoraRtcCallEvent) => {
      switch (event.type) {
        case 'joined':
          events.onJoined();
          break;
        case 'remoteJoined':
          if (typeof event.remoteUid === 'number') events.onRemoteJoined(event.remoteUid);
          break;
        case 'remoteLeft':
          events.onRemoteLeft();
          break;
        case 'error':
          events.onError(event.message ?? 'Agora reported an unknown call error.');
          break;
        case 'ended':
          events.onCallEnded();
          break;
      }
    },
  );
  let released = false;
  try {
    await nativeModule.startCall(
      credentials.appId,
      credentials.token,
      credentials.channel,
      credentials.uid,
      credentials.call.callType,
    );
  } catch (error) {
    installSubscription.remove();
    callSubscription.remove();
    throw error;
  }

  return {
    SurfaceView: null,
    muteAudio: (muted) => nativeModule.setMuted(muted),
    muteVideo: (muted) => nativeModule.setCameraEnabled(!muted),
    setSpeakerphone: (enabled) => nativeModule.setSpeakerphone(enabled),
    switchCamera: () => nativeModule.switchCamera(),
    leave: async () => {
      if (released) return;
      released = true;
      installSubscription.remove();
      callSubscription.remove();
      await nativeModule.closeCall();
    },
  };
}

async function connectDaily(
  credentials: CallCredentials,
  events: CallProviderEvents,
  signal?: AbortSignal,
): Promise<CallProviderHandle> {
  if (credentials.call.callType !== 'video') {
    throw new Error('The Daily on-demand call POC currently supports video calls only.');
  }
  if (!DAILY_ROOM_URL) {
    throw new Error('Set EXPO_PUBLIC_DAILY_ROOM_URL to use the Daily call POC.');
  }
  if (!dfdDaily) {
    throw new Error('The Android on-demand Daily calling module is not available.');
  }
  await requestMediaPermissions(credentials.call.callType);
  if (signal?.aborted) throw new Error(i18n.t('calls.setupCancelled'));

  const emitter = new NativeEventEmitter<DfdDailyEventMap>(dfdDaily);
  const callSubscription = emitter.addListener('DfdDailyCallEvent', (event: DfdDailyCallEvent) => {
    if (event.type === 'joined') events.onJoined();
    if (event.type === 'error') events.onError(event.message ?? 'Daily call error.');
    if (event.type === 'ended') events.onCallEnded();
  });
  let released = false;
  const installFeature = () =>
    new Promise<void>((resolve, reject) => {
      let settled = false;
      let progressSubscription: ReturnType<typeof emitter.addListener> | null = null;
      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        progressSubscription?.remove();
        if (error) reject(error);
        else resolve();
      };
      progressSubscription = emitter.addListener(
        'DfdDailyInstallState',
        (state: DfdDailyInstallState) => {
          events.onInstallProgress(state);
          if (state.status === '6') finish();
          if (state.status === '7') {
            finish(new Error('Google Play could not install the Daily calling feature.'));
          }
          if (state.status === '9') finish(new Error('Daily feature download was canceled.'));
        },
      );
      if (settled) progressSubscription.remove();
      void dfdDaily.install().then(
        (sessionId) => {
          if (sessionId === null) finish();
        },
        (error: unknown) => finish(error instanceof Error ? error : new Error(String(error))),
      );
    });

  try {
    await installFeature();
    if (signal?.aborted) throw new Error(i18n.t('calls.setupCancelled'));
    await dfdDaily.openCall(DAILY_ROOM_URL);
  } catch (error) {
    callSubscription.remove();
    throw error;
  }

  return {
    SurfaceView: null,
    leave: async () => {
      if (released) return;
      released = true;
      callSubscription.remove();
      await dfdDaily.closeCall();
    },
  };
}

export async function connectCallProvider(
  credentials: CallCredentials,
  events: CallProviderEvents,
  signal?: AbortSignal,
): Promise<CallProviderHandle> {
  if (CALL_PROVIDER === 'agora') return connectAgoraRtc(credentials, events, signal);
  if (CALL_PROVIDER === 'daily') return connectDaily(credentials, events, signal);
  throw new Error(
    `Unsupported EXPO_PUBLIC_CALL_PROVIDER "${CALL_PROVIDER}". Use "agora" or "daily".`,
  );
}

export async function cancelCallFeatureInstall(): Promise<void> {
  if (CALL_PROVIDER === 'agora') {
    await getNativeModule().cancelInstall();
    return;
  }
  if (CALL_PROVIDER === 'daily') {
    if (!dfdDaily) throw new Error('The Android on-demand Daily calling module is not available.');
    await dfdDaily.cancel();
    return;
  }
  throw new Error(`Unsupported EXPO_PUBLIC_CALL_PROVIDER "${CALL_PROVIDER}".`);
}
