import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { AlertContent } from '@/shared/ConfirmationModal';
import { useAlertDialog } from '@/shared/AlertProvider';
import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { APP_ROUTES } from '@/routes';
import { joinCall, rejectCall } from '@/shared/calls/api/callSessionApi';
import { getCallHistory, type CallHistoryEntry } from '@/shared/calls/api/callsApi';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { setActiveCallCredentials } from '@/shared/calls/callSessionStore';
import { i18n, useAppLocale } from '@/shared/i18n';
import { colors, radius, spacing, typography } from '@/shared/theme';

const text = {
  get incoming() {
    return i18n.t('calls.incoming.title');
  },
  get accept() {
    return i18n.t('calls.incoming.accept');
  },
  get reject() {
    return i18n.t('calls.incoming.reject');
  },
  get failed() {
    return i18n.t('calls.incoming.failed');
  },
  get unknown() {
    return i18n.t('calls.unknownCaller');
  },
} as const;

export function IncomingCallOverlay() {
  useAppLocale();
  const { alert, showAlert, dismissAlert } = useAlertDialog();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const [busyCallId, setBusyCallId] = useState<string | null>(null);
  const incomingQueryKey = ['communications', 'calls', session?.user.id, 'incoming'];
  const incomingCalls = useQuery({
    queryKey: incomingQueryKey,
    queryFn: () => {
      if (!session)
        throw new Error(i18n.t('ui.incoming.call.overlay.an.authenticated.session.is.required'));
      return getCallHistory(session, 'incoming', (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    enabled: Boolean(session),
    refetchInterval: 3000,
    staleTime: 0,
  });
  const call = incomingCalls.data?.[0];
  const callerName = call?.counterparty?.fullName ?? call?.counterparty?.username ?? text.unknown;
  const hasReportedIncomingError = useRef(false);
  useEffect(() => {
    if (!incomingCalls.isError) {
      hasReportedIncomingError.current = false;
      return;
    }
    if (!hasReportedIncomingError.current) {
      hasReportedIncomingError.current = true;
      showAlert(text.failed);
    }
  }, [incomingCalls.isError, showAlert]);
  const joinMutation = useMutation({
    mutationFn: async (callId: string) => {
      if (!session)
        throw new Error(i18n.t('ui.incoming.call.overlay.an.authenticated.session.is.required'));
      return joinCall(session, callId, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    onSuccess: (credentials) => {
      setActiveCallCredentials(credentials);
      setBusyCallId(null);
      queryClient.setQueryData<CallHistoryEntry[]>(incomingQueryKey, (entries) =>
        entries?.filter((entry) => entry.id !== credentials.call.id),
      );
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls'] });
      router.push(APP_ROUTES.call(credentials.call.id, callerName));
    },
    onError: () => {
      setBusyCallId(null);
      void incomingCalls.refetch();
    },
  });
  const rejectMutation = useMutation({
    mutationFn: async (callId: string) => {
      if (!session)
        throw new Error(i18n.t('ui.incoming.call.overlay.an.authenticated.session.is.required'));
      await rejectCall(session, callId, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
      return callId;
    },
    onSuccess: (callId) => {
      setBusyCallId(null);
      queryClient.setQueryData<CallHistoryEntry[]>(incomingQueryKey, (entries) =>
        entries?.filter((entry) => entry.id !== callId),
      );
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls'] });
    },
    onError: () => {
      setBusyCallId(null);
      void incomingCalls.refetch();
    },
  });

  const isBusy = Boolean(call && busyCallId === call.id);
  return (
    <Modal
      animationType="fade"
      onRequestClose={alert ? dismissAlert : () => undefined}
      transparent
      visible={Boolean(call || alert)}
    >
      {alert ? (
        <AlertContent alert={alert} onDismiss={dismissAlert} />
      ) : (
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.title}>
              {text.incoming}
            </Text>
            <DirectoryPortrait
              size={74}
              user={
                call?.counterparty ?? { id: call?.id ?? '', fullName: callerName, username: null }
              }
            />
            <Text numberOfLines={2} style={styles.caller}>
              {callerName}
            </Text>
            <Text style={styles.callType}>
              {call?.callType === 'video' ? i18n.t('calls.video') : i18n.t('calls.audio')}
            </Text>
            {isBusy ? (
              <ActivityIndicator color={colors.primary} style={styles.spinner} />
            ) : (
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={!call || Boolean(busyCallId)}
                  onPress={() => {
                    if (call) {
                      setBusyCallId(call.id);
                      rejectMutation.mutate(call.id);
                    }
                  }}
                  style={[styles.action, styles.reject]}
                >
                  <CallGlyph name="hangup" color={colors.error} />
                  <Text style={styles.actionLabel}>{text.reject}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={!call || Boolean(busyCallId)}
                  onPress={() => {
                    if (call) {
                      setBusyCallId(call.id);
                      joinMutation.mutate(call.id);
                    }
                  }}
                  style={[styles.action, styles.accept]}
                >
                  <CallGlyph
                    name={call?.callType === 'video' ? 'video' : 'phone'}
                    color={colors.surface}
                  />
                  <Text style={[styles.actionLabel, styles.acceptLabel]}>{text.accept}</Text>
                </Pressable>
              </View>
            )}
            {joinMutation.isError || rejectMutation.isError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {text.failed}
              </Text>
            ) : null}
            {incomingCalls.isError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {text.failed}
              </Text>
            ) : null}
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  caller: {
    ...typography.heading,
    marginTop: spacing.sm,
    color: colors.text,
    textAlign: 'center',
  },
  callType: {
    ...typography.body,
    marginTop: spacing.xs,
    color: colors.textSecondary,
  },
  actions: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  action: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  reject: {
    backgroundColor: colors.background,
  },
  accept: {
    backgroundColor: colors.primary,
  },
  actionLabel: {
    ...typography.label,
    color: colors.text,
  },
  acceptLabel: {
    color: colors.surface,
  },
  spinner: {
    marginTop: spacing.xl,
  },
  error: {
    ...typography.caption,
    marginTop: spacing.md,
    color: colors.error,
    textAlign: 'center',
  },
});
