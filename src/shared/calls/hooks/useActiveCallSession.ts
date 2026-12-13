import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import {
  cancelCallFeatureInstall,
  connectCallProvider,
  type CallProviderHandle,
} from '@/shared/calls/agoraRtc';
import { endCall, getCallSession, joinCall } from '@/shared/calls/api/callSessionApi';
import {
  clearActiveCallCredentials,
  getActiveCallCredentials,
  setActiveCallCredentials,
} from '@/shared/calls/callSessionStore';
import { i18n } from '@/shared/i18n';

const terminalStatuses = new Set(['ended', 'cancelled', 'rejected', 'missed', 'failed']);

export function useActiveCallSession(callId: string) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const callHandleRef = useRef<CallProviderHandle | null>(null);
  const [RtcSurfaceView, setRtcSurfaceView] = useState<CallProviderHandle['SurfaceView'] | null>(
    null,
  );
  const [remoteUid, setRemoteUid] = useState<number | null>(null);
  const [isJoining, setIsJoining] = useState(true);
  const [muted, setMuted] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [callError, setCallError] = useState<string | null>(null);
  const [installProgress, setInstallProgress] = useState<{
    status: string;
    bytesDownloaded: number;
    totalBytesToDownload: number;
  } | null>(null);
  const [joinAttempt, setJoinAttempt] = useState(0);
  const [locallyFinished, setLocallyFinished] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const sessionUpdate = useCallback(
    (nextSession: typeof session) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
    [queryClient],
  );
  const callQuery = useQuery({
    queryKey: ['communications', 'call', session?.user.id, callId],
    queryFn: () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getCallSession(session, callId, sessionUpdate);
    },
    enabled: Boolean(session && callId),
    refetchInterval: 2500,
  });
  const call = callQuery.data ?? null;
  const callFinished = locallyFinished || Boolean(call && terminalStatuses.has(call.callStatus));

  const leaveRtc = useCallback(() => {
    const handle = callHandleRef.current;
    callHandleRef.current = null;
    const leaveResult = handle?.leave();
    if (leaveResult instanceof Promise) {
      void leaveResult.catch((error: unknown) => {
        setCallError(error instanceof Error ? error.message : i18n.t('calls.controlFailed'));
      });
    }
  }, []);

  const finishCall = useCallback(async () => {
    if (!session || isEnding) return;
    setIsEnding(true);
    try {
      await endCall(session, callId, sessionUpdate);
      setLocallyFinished(true);
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls'] });
    } catch {
      Alert.alert(i18n.t('calls.endFailedTitle'), i18n.t('calls.endFailed'));
    } finally {
      leaveRtc();
      clearActiveCallCredentials(callId);
      setIsEnding(false);
    }
  }, [callId, isEnding, leaveRtc, queryClient, session, sessionUpdate]);

  useEffect(() => {
    if (!call || !terminalStatuses.has(call.callStatus)) return;
    clearActiveCallCredentials(callId);
    leaveRtc();
  }, [call, callId, leaveRtc]);

  useEffect(() => {
    if (!session || !callId || !call?.callType) return undefined;
    let cancelled = false;
    const joinRtc = async () => {
      try {
        let credentials = getActiveCallCredentials(callId);
        if (!credentials) {
          credentials = await joinCall(session, callId, sessionUpdate);
          setActiveCallCredentials(credentials);
        }
        const handle = await connectCallProvider(credentials, {
          onJoined: () => setIsJoining(false),
          onRemoteJoined: setRemoteUid,
          onRemoteLeft: () => setRemoteUid(null),
          onError: setCallError,
          onCallEnded: () => void finishCall(),
          onInstallProgress: setInstallProgress,
        });
        if (cancelled) {
          handle.leave();
          return;
        }
        callHandleRef.current = handle;
        setRtcSurfaceView(() => handle.SurfaceView);
      } catch (error) {
        if (!cancelled) {
          setIsJoining(false);
          setCallError(error instanceof Error ? error.message : i18n.t('calls.joinFailed'));
        }
      }
    };
    void joinRtc();
    return () => {
      cancelled = true;
      leaveRtc();
    };
  }, [call?.callType, callId, finishCall, joinAttempt, leaveRtc, session, sessionUpdate]);

  useEffect(() => {
    return () => clearActiveCallCredentials(callId);
  }, [callId]);

  const runControl = async (action: () => number | Promise<number>, onSuccess: () => void) => {
    try {
      if ((await action()) < 0) throw new Error(i18n.t('calls.controlFailed'));
      onSuccess();
    } catch (error) {
      setCallError(error instanceof Error ? error.message : i18n.t('calls.controlFailed'));
    }
  };
  const toggleMute = () => {
    const handle = callHandleRef.current;
    const muteAudio = handle?.muteAudio;
    if (!muteAudio) return;
    const nextMuted = !muted;
    void runControl(
      () => muteAudio(nextMuted),
      () => setMuted(nextMuted),
    );
  };
  const toggleCamera = () => {
    const handle = callHandleRef.current;
    const muteVideo = handle?.muteVideo;
    if (!muteVideo) return;
    const nextEnabled = !cameraEnabled;
    void runControl(
      () => muteVideo(!nextEnabled),
      () => setCameraEnabled(nextEnabled),
    );
  };
  const toggleSpeaker = () => {
    const handle = callHandleRef.current;
    const setSpeakerphone = handle?.setSpeakerphone;
    if (!setSpeakerphone) return;
    const nextEnabled = !speakerEnabled;
    void runControl(
      () => setSpeakerphone(nextEnabled),
      () => setSpeakerEnabled(nextEnabled),
    );
  };
  const switchCamera = () => {
    const handle = callHandleRef.current;
    const switchCamera = handle?.switchCamera;
    if (switchCamera) void runControl(switchCamera, () => undefined);
  };
  const cancelFeatureInstall = async () => {
    try {
      await cancelCallFeatureInstall();
    } catch (error) {
      setCallError(error instanceof Error ? error.message : i18n.t('calls.controlFailed'));
    }
  };
  const retryJoin = () => {
    setCallError(null);
    setInstallProgress(null);
    setIsJoining(true);
    setJoinAttempt((attempt) => attempt + 1);
  };

  const isInstallingFeature =
    installProgress !== null && ['1', '2', '3', '5', '8'].includes(installProgress.status);
  const installPercent =
    installProgress && installProgress.totalBytesToDownload > 0
      ? Math.min(
          100,
          Math.floor(
            (installProgress.bytesDownloaded / installProgress.totalBytesToDownload) * 100,
          ),
        )
      : null;

  return {
    call,
    callQuery,
    callFinished,
    RtcSurfaceView,
    remoteUid,
    isJoining,
    muted,
    cameraEnabled,
    speakerEnabled,
    callError,
    isInstallingFeature,
    installPercent,
    isEnding,
    finishCall,
    cancelFeatureInstall,
    retryJoin,
    toggleMute,
    toggleCamera,
    toggleSpeaker,
    switchCamera,
  };
}
