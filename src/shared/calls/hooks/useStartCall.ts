import { i18n } from '@/shared/i18n';
import { Wallet01Icon } from '@hugeicons/core-free-icons';
import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { useAppAlert } from '@/shared/AlertProvider';
import type { AuthSession } from '@/auth/types/session';
import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { APP_ROUTES } from '@/routes';
import { createCall, endCall, joinCall } from '@/shared/calls/api/callSessionApi';
import { setActiveCallCredentials } from '@/shared/calls/callSessionStore';
import { ApiRequestError, type AuthSessionUpdateHandler } from '@/shared/api/apiClient';
import { logAuthWarning } from '@/auth/utils/authDebug';
import { getCallQuote } from '@/shared/wallet/api/walletApi';

export function useStartCall() {
  const showAlert = useAppAlert();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: session } = useAuthSession();
  const isStartingRef = useRef(false);
  const startCallMutation = useMutation({
    mutationFn: async ({
      receiverId,
      callType,
      name,
    }: {
      receiverId: string;
      callType: 'audio' | 'video';
      name: string;
    }) => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      let activeSession = session;
      const onSessionUpdate: AuthSessionUpdateHandler = (nextSession: AuthSession | null) => {
        if (nextSession) activeSession = nextSession;
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
      };
      const created = await createCall(activeSession, receiverId, callType, onSessionUpdate);
      try {
        return {
          credentials: await joinCall(activeSession, created.call.id, onSessionUpdate),
          name,
        };
      } catch (error) {
        try {
          await endCall(activeSession, created.call.id, onSessionUpdate);
        } catch (cleanupError) {
          throw new Error(
            `Call setup failed (${String(error)}) and cleanup failed (${String(cleanupError)}).`,
          );
        }
        throw error;
      }
    },
    onSuccess: ({ credentials, name }) => {
      setActiveCallCredentials(credentials);
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls'] });
      router.push(APP_ROUTES.call(credentials.call.id, name));
    },
    onError: (error) => {
      logAuthWarning('calls.start_failed', error);
      const message =
        error instanceof ApiRequestError && error.status === 503
          ? 'The calling service is unavailable. Please try again later.'
          : 'Could not start this call. Please try again.';
      showAlert(i18n.t('ui.use.start.call.call.unavailable'), message);
    },
  });

  const startCall = async (receiverId: string, callType: 'audio' | 'video', name = '') => {
    if (isStartingRef.current || !session) return;
    isStartingRef.current = true;
    const onSessionUpdate: AuthSessionUpdateHandler = (nextSession) =>
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
    try {
      const quote = await getCallQuote(session, callType, onSessionUpdate);
      if (!quote.isSufficient) {
        isStartingRef.current = false;
        showAlert(
          i18n.t('ui.use.start.call.low.coin.balance'),
          i18n.t(
            'ui.use.start.call.value1.calls.cost.coinsperminute.coins.per.minute.your.balance',
            {
              value1: String(callType === 'video' ? 'Video' : 'Audio'),
              coinsPerMinute: String(quote.coinsPerMinute),
              balance: String(quote.balance),
            },
          ),
          [
            { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
            {
              text: i18n.t('ui.use.start.call.open.wallet'),
              onPress: () => router.push(APP_ROUTES.wallet),
            },
          ],
          { icon: Wallet01Icon },
        );
        return;
      }
    } catch (error) {
      isStartingRef.current = false;
      logAuthWarning('calls.wallet_quote_failed', error);
      showAlert(
        i18n.t('ui.use.start.call.could.not.check.balance'),
        i18n.t('ui.use.start.call.please.try.again.before.starting.the.call'),
      );
      return;
    }
    startCallMutation.mutate(
      { receiverId, callType, name },
      {
        onSettled: () => {
          isStartingRef.current = false;
        },
      },
    );
  };

  return {
    startCall,
    isStarting: startCallMutation.isPending,
  };
}
