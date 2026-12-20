import { PermissionsAndroid, Platform } from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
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
): Promise<CallProviderHandle> {
  const hasPermission = await requestMediaPermissions(credentials.call.callType);
  if (!hasPermission) throw new Error('Microphone or camera access was denied.');

  const engine = createAgoraRtcEngine();
  const context = new RtcEngineContext();
  context.appId = credentials.appId;
  context.channelProfile = ChannelProfileType.ChannelProfileCommunication;
  let eventHandlerRegistered = false;
  let joined = false;
  let videoEnabled = false;
  const eventHandler: IRtcEngineEventHandler = {
    onJoinChannelSuccess: () => events.onJoined(),
    onUserJoined: (connection, uid) => {
      void connection;
      events.onRemoteJoined(uid);
    },
    onUserOffline: () => events.onRemoteLeft(),
    onError: (code: number, message: string) => events.onError(`${message} (${code})`),
  };

  try {
    assertAgoraSuccess(engine.initialize(context), 'Agora initialization');
    assertAgoraSuccess(engine.enableAudio(), 'Agora audio initialization');
    assertAgoraSuccess(engine.setEnableSpeakerphone(true), 'Speakerphone setup');
    if (credentials.call.callType === 'video') {
      assertAgoraSuccess(engine.startPreview(), 'Camera preview');
      assertAgoraSuccess(engine.enableVideo(), 'Agora video initialization');
      videoEnabled = true;
    }
    eventHandlerRegistered = engine.registerEventHandler(eventHandler);
    if (!eventHandlerRegistered) throw new Error('Could not register Agora call events.');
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
    if (eventHandlerRegistered) engine.unregisterEventHandler(eventHandler);
    if (joined) engine.leaveChannel();
    if (videoEnabled) engine.stopPreview();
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
      if (eventHandlerRegistered) engine.unregisterEventHandler(eventHandler);
      if (joined) engine.leaveChannel();
      if (videoEnabled) engine.stopPreview();
      engine.release();
    },
  };
}

export async function cancelCallFeatureInstall(): Promise<void> {
  throw new Error('On-demand Agora RTC delivery is only available on Android.');
}
