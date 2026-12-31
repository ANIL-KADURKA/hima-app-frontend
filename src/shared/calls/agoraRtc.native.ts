import { i18n } from '@/shared/i18n';
import { PermissionsAndroid, Platform } from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  ConnectionChangedReasonType,
  ConnectionStateType,
  type IRtcEngineEventHandler,
  RtcEngineContext,
  RtcSurfaceView,
  createAgoraRtcEngine,
} from 'react-native-agora';

import type { CallCredentials } from '@/shared/calls/api/callSessionApi';
import type { CallProviderEvents, CallProviderHandle } from '@/shared/calls/agoraRtc';

async function requestMediaPermissions(callType: 'audio' | 'video') {
  if (Platform.OS !== 'android') return true;
  const permissions =
    callType === 'video'
      ? [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, PermissionsAndroid.PERMISSIONS.CAMERA]
      : [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
  const results = await PermissionsAndroid.requestMultiple(permissions);
  return permissions.every(
    (permission) => results[permission] === PermissionsAndroid.RESULTS.GRANTED,
  );
}

function assertAgoraSuccess(code: number, action: string) {
  if (code < 0) throw new Error(`${action} failed (${code}).`);
}

export async function connectCallProvider(
  credentials: CallCredentials,
  events: CallProviderEvents,
  signal?: AbortSignal,
): Promise<CallProviderHandle> {
  const hasPermission = await requestMediaPermissions(credentials.call.callType);
  if (signal?.aborted) throw new Error(i18n.t('calls.setupCancelled'));
  if (!hasPermission) throw new Error(i18n.t('calls.permissionDenied'));

  const engine = createAgoraRtcEngine();
  const context = new RtcEngineContext();
  context.appId = credentials.appId;
  context.channelProfile = ChannelProfileType.ChannelProfileCommunication;
  let joined = false;
  let previewStarted = false;
  const eventHandler = {
    onJoinChannelSuccess: () => events.onJoined(),
    onUserJoined: (connection, uid) => {
      void connection;
      events.onRemoteJoined(uid);
    },
    onUserOffline: () => events.onRemoteLeft(),
    onError: (code: number, message: string) => {
      if (__DEV__) console.info('[calls] rtc_error', { code });
      events.onError(`${message || 'Agora error'} (${code})`);
    },
    onConnectionStateChanged: (connection, state, reason) => {
      void connection;
      if (__DEV__) console.info('[calls] rtc_connection', { state, reason });
      if (state === ConnectionStateType.ConnectionStateFailed) {
        const credentialRejected =
          reason === ConnectionChangedReasonType.ConnectionChangedInvalidAppId ||
          reason === ConnectionChangedReasonType.ConnectionChangedInvalidToken;
        events.onError(
          credentialRejected
            ? `Agora rejected the call credentials (reason ${reason}).`
            : `Agora connection failed (reason ${reason}).`,
        );
      }
    },
  } satisfies IRtcEngineEventHandler;

  try {
    assertAgoraSuccess(engine.initialize(context), 'Agora initialization');
    engine.addListener('onJoinChannelSuccess', eventHandler.onJoinChannelSuccess);
    engine.addListener('onUserJoined', eventHandler.onUserJoined);
    engine.addListener('onUserOffline', eventHandler.onUserOffline);
    engine.addListener('onError', eventHandler.onError);
    engine.addListener('onConnectionStateChanged', eventHandler.onConnectionStateChanged);
    assertAgoraSuccess(engine.enableAudio(), 'Agora audio initialization');
    const routeCode = engine.setDefaultAudioRouteToSpeakerphone(true);
    if (__DEV__ && routeCode < 0)
      console.info('[calls] rtc_default_audio_route_failed', { code: routeCode });
    if (credentials.call.callType === 'video') {
      assertAgoraSuccess(engine.enableVideo(), 'Agora video initialization');
      const previewCode = engine.startPreview();
      previewStarted = previewCode >= 0;
      if (__DEV__ && !previewStarted)
        console.info('[calls] rtc_preview_failed', { code: previewCode });
    }
    const joinCode = engine.joinChannelWithUserAccount(
      credentials.token,
      credentials.channel,
      credentials.uid,
      {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishMicrophoneTrack: true,
        publishCameraTrack: credentials.call.callType === 'video',
        autoSubscribeAudio: true,
        autoSubscribeVideo: credentials.call.callType === 'video',
      },
    );
    assertAgoraSuccess(joinCode, 'Agora channel join');
    joined = true;
  } catch (error) {
    if (joined) engine.leaveChannel();
    if (previewStarted) engine.stopPreview();
    engine.release();
    throw error;
  }

  let released = false;
  return {
    SurfaceView: RtcSurfaceView,
    muteAudio: (muted) => engine.muteLocalAudioStream(muted),
    muteVideo: (muted) => engine.muteLocalVideoStream(muted),
    setSpeakerphone: (enabled) => engine.setEnableSpeakerphone(enabled),
    switchCamera: () => engine.switchCamera(),
    leave: () => {
      if (released) return;
      released = true;
      if (joined) engine.leaveChannel();
      if (previewStarted) engine.stopPreview();
      engine.release();
    },
  };
}

export async function cancelCallFeatureInstall(): Promise<void> {
  throw new Error('On-demand Agora RTC delivery is only available on Android.');
}
