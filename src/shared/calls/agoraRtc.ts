import { i18n } from '@/shared/i18n';
import type { ComponentType } from 'react';

import type { CallCredentials } from '@/shared/calls/api/callSessionApi';

export type CallProviderEvents = {
  onJoined: () => void;
  onRemoteJoined: (uid: number) => void;
  onRemoteLeft: () => void;
  onError: (message: string) => void;
  onCallEnded: () => void;
  onInstallProgress: (progress: {
    status: string;
    bytesDownloaded: number;
    totalBytesToDownload: number;
  }) => void;
};

export type CallProviderHandle = {
  SurfaceView: ComponentType<import('react-native-agora').RtcSurfaceViewProps> | null;
  muteAudio?: (muted: boolean) => number | Promise<number>;
  muteVideo?: (muted: boolean) => number | Promise<number>;
  setSpeakerphone?: (enabled: boolean) => number | Promise<number>;
  switchCamera?: () => number | Promise<number>;
  leave: () => void | Promise<void>;
};

export async function connectCallProvider(
  credentials: CallCredentials,
  events: CallProviderEvents,
  signal?: AbortSignal,
): Promise<CallProviderHandle> {
  void credentials;
  void events;
  void signal;
  throw new Error(i18n.t('calls.nativeRequired'));
}

export async function cancelCallFeatureInstall(): Promise<void> {
  throw new Error('On-demand Agora RTC delivery is only available on Android.');
}
