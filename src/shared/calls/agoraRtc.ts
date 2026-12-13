import type { ComponentType } from 'react';

import type { CallCredentials } from '@/shared/calls/api/callSessionApi';

export type AgoraCallEvents = {
  onJoined: () => void;
  onRemoteJoined: (uid: number) => void;
  onRemoteLeft: () => void;
  onError: (message: string) => void;
};

export type AgoraCallHandle = {
  SurfaceView: ComponentType<import('react-native-agora').RtcSurfaceViewProps>;
  muteAudio: (muted: boolean) => number;
  muteVideo: (muted: boolean) => number;
  setSpeakerphone: (enabled: boolean) => number;
  switchCamera: () => number;
  leave: () => void;
};

export async function connectAgoraRtc(
  credentials: CallCredentials,
  events: AgoraCallEvents,
  signal?: AbortSignal,
): Promise<AgoraCallHandle> {
  void credentials;
  void events;
  void signal;
  throw new Error('Agora RTC calls require the native application.');
}
