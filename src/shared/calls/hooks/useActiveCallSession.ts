import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { connectAgoraRtc, type AgoraCallHandle } from '@/shared/calls/agoraRtc';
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
  const callHandleRef = useRef<AgoraCallHandle | null>(null);
  const [RtcSurfaceView, setRtcSurfaceView] = useState<AgoraCallHandle['SurfaceView'] | null>(null);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);
  const [isJoining, setIsJoining] = useState(true);
  const [muted, setMuted] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [callError, setCallError] = useState<string | null>(null);
  const [locallyFinished, setLocallyFinished] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const sessionUpdate = useCallback(
    (nextSession: typeof session) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
    [queryClient],
  );
  const sessionId = session?.session_id;
  const joinCurrentCall = useEffectEvent((targetCallId: string, expectedSessionId: string) => {
    if (!session || session.session_id !== expectedSessionId) {
      throw new Error('An authenticated session is required.');
    }
    return joinCall(session, targetCallId, sessionUpdate);
  });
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
    handle?.leave();
  }, []);

  useEffect(() => {
    if (callFinished) clearActiveCallCredentials(callId);
  }, [callFinished, callId]);

  useEffect(() => {
    if (!sessionId || !callId || !call?.callType || callFinished) return undefined;
    const joinAttempt = new AbortController();
    const { signal } = joinAttempt;
    const joinRtc = async () => {
      try {
        let credentials = getActiveCallCredentials(callId);
        if (!credentials) {
          credentials = await joinCurrentCall(callId, sessionId);
          if (signal.aborted) return;
          setActiveCallCredentials(credentials);
        }
        const handle = await connectAgoraRtc(
          credentials,
          {
            onJoined: () => {
              if (signal.aborted) return;
              setIsJoining(false);
              setCallError(null);
            },
            onRemoteJoined: (uid) => {
              if (!signal.aborted) setRemoteUid(uid);
            },
            onRemoteLeft: () => {
              if (!signal.aborted) setRemoteUid(null);
            },
            onError: (message) => {
              if (!signal.aborted) setCallError(message);
            },
          },
          signal,
        );
        if (signal.aborted) {
          handle.leave();
          return;
        }
        callHandleRef.current = handle;
        setRtcSurfaceView(() => handle.SurfaceView);
      } catch (error) {
        if (!signal.aborted) {
          setIsJoining(false);
          setCallError(error instanceof Error ? error.message : i18n.t('calls.joinFailed'));
        }
      }
    };
    void joinRtc();
    return () => {
      joinAttempt.abort();
      leaveRtc();
    };
  }, [call?.callType, callFinished, callId, leaveRtc, sessionId]);

  useEffect(() => {
    return () => clearActiveCallCredentials(callId);
  }, [callId]);

  const finishCall = async () => {
    if (!session || isEnding || callFinished) return;
    setIsEnding(true);
    try {
      await endCall(session, callId, sessionUpdate);
      setLocallyFinished(true);
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls'] });
    } catch {
      Alert.alert(i18n.t('calls.endFailedTitle'), i18n.t('calls.endFailed'));
    } finally {
      setIsEnding(false);
    }
  };

  const toggleMute = () => {
    const handle = callHandleRef.current;
    if (!handle) return;
    const nextMuted = !muted;
    if (handle.muteAudio(nextMuted) < 0) {
      Alert.alert(i18n.t('calls.controlFailed'));
      return;
    }
    setMuted(nextMuted);
  };
  const toggleCamera = () => {
    const handle = callHandleRef.current;
    if (!handle) return;
    const nextEnabled = !cameraEnabled;
    if (handle.muteVideo(!nextEnabled) < 0) {
      Alert.alert(i18n.t('calls.controlFailed'));
      return;
    }
    setCameraEnabled(nextEnabled);
  };
  const toggleSpeaker = () => {
    const handle = callHandleRef.current;
    if (!handle) return;
    const nextEnabled = !speakerEnabled;
    if (handle.setSpeakerphone(nextEnabled) < 0) {
      Alert.alert(i18n.t('calls.controlFailed'));
      return;
    }
    setSpeakerEnabled(nextEnabled);
  };
  const switchCamera = () => {
    const handle = callHandleRef.current;
    if (handle && handle.switchCamera() < 0) Alert.alert(i18n.t('calls.controlFailed'));
  };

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
    isEnding,
    finishCall,
    toggleMute,
    toggleCamera,
    toggleSpeaker,
    switchCamera,
  };
}
