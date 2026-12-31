import { i18n } from '@/shared/i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { AppState, Platform } from 'react-native';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { useStartCall } from '@/shared/calls/hooks/useStartCall';
import {
  getAgoraChatCredentials,
  getConversationMessages,
  markConversationRead,
  sendConversationMessage,
} from '@/shared/social/api/chatApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import type { ChatMessage, InboxConversation } from '@/shared/social/api/chatApi';
import { connectAgoraRtm, type AgoraRtmConnection } from '@/shared/communications/agoraRtm';

function logRtmFailure(operation: 'login' | 'publish', error: unknown) {
  if (!__DEV__) return;
  const code =
    typeof error === 'object' &&
    error !== null &&
    'errorCode' in error &&
    typeof error.errorCode === 'number'
      ? error.errorCode
      : undefined;
  console.warn(
    `[chat] Agora RTM ${operation} failed${code === undefined ? '' : ` (code ${code})`}`,
  );
}

export function useConversationData(
  conversationId: string,
  participantId: string,
  atLatest: boolean,
) {
  const focused = useIsFocused();
  const { data: session } = useAuthSession();
  const queryClient = useQueryClient();
  const { startCall, isStarting } = useStartCall();
  const [draft, setDraft] = useState('');
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const androidDirectChat = Platform.OS === 'android' && Boolean(participantId);
  const chatActive = focused && appActive;
  const rtmConnection = useRef<AgoraRtmConnection | null>(null);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setAppActive(state === 'active'),
    );
    return () => subscription.remove();
  }, []);

  function notifyPeer(messageId: string) {
    const connection = rtmConnection.current;
    if (!participantId || !connection) return;
    void connection
      .publish(participantId, JSON.stringify({ conversationId, messageId }))
      .catch((error: unknown) => logRtmFailure('publish', error));
  }

  const sessionUpdate = (nextSession: typeof session) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
  };
  const queryKey = useMemo(
    () => SOCIAL_QUERY_KEYS.messages(session?.user.id, conversationId),
    [conversationId, session?.user.id],
  );
  const messagesQuery = useQuery({
    queryKey,
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getConversationMessages(session, conversationId, sessionUpdate);
    },
    enabled: Boolean(session && conversationId),
    refetchInterval: chatActive ? (androidDirectChat ? 3000 : 4000) : false,
  });
  const rtmCredentialsQuery = useQuery({
    queryKey: ['communications', 'chat-token', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getAgoraChatCredentials(session, sessionUpdate);
    },
    enabled: Boolean(session && participantId),
    staleTime: 50 * 60 * 1000,
  });
  const inboxKey = SOCIAL_QUERY_KEYS.inbox(session?.user.id);
  const {
    mutate: acknowledgeMessage,
    variables: lastAcknowledged,
    isPending: isAcknowledging,
  } = useMutation({
    mutationFn: async ({
      messageId,
      deliveredOnly,
    }: {
      messageId: string;
      deliveredOnly: boolean;
    }) => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      await markConversationRead(session, conversationId, messageId, sessionUpdate, deliveredOnly);
      return { messageId, deliveredOnly };
    },
    onSuccess: async ({ messageId, deliveredOnly }) => {
      if (!deliveredOnly) {
        await queryClient.cancelQueries({ queryKey: inboxKey, exact: true });
        queryClient.setQueryData<InboxConversation[]>(inboxKey, (current) =>
          current?.map((chat) =>
            chat.id === conversationId && chat.latestMessage?.id === messageId
              ? { ...chat, unreadCount: 0 }
              : chat,
          ),
        );
        void queryClient.invalidateQueries({ queryKey: inboxKey, exact: true });
      }
      if (androidDirectChat) notifyPeer(messageId);
    },
    retry: 1,
  });
  const latestId = messagesQuery.data?.at(-1)?.id;
  useEffect(() => {
    if (!chatActive || !latestId || isAcknowledging) return;
    if (!atLatest && !androidDirectChat) return;
    const deliveredOnly = !atLatest;
    if (
      lastAcknowledged?.messageId === latestId &&
      (deliveredOnly || !lastAcknowledged.deliveredOnly)
    )
      return;
    acknowledgeMessage({ messageId: latestId, deliveredOnly });
  }, [
    acknowledgeMessage,
    androidDirectChat,
    atLatest,
    chatActive,
    isAcknowledging,
    lastAcknowledged,
    latestId,
  ]);

  const sendMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return sendConversationMessage(
        session,
        conversationId,
        messageText,
        Crypto.randomUUID(),
        sessionUpdate,
      );
    },
    onSuccess: async (message) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      void queryClient.invalidateQueries({ queryKey: inboxKey, refetchType: 'none' });
      queryClient.setQueryData<ChatMessage[]>(queryKey, (messages) => {
        const existing = messages ?? [];
        return existing.some((item) => item.id === message.id) ? existing : [...existing, message];
      });
      notifyPeer(message.id);
    },
  });

  useEffect(() => {
    const credentials = rtmCredentialsQuery.data;
    if (!credentials || !participantId) return undefined;
    let cancelled = false;
    let connection: AgoraRtmConnection | null = null;
    const openConnection = async () => {
      try {
        connection = await connectAgoraRtm(
          credentials.appId,
          credentials.userId,
          credentials.token,
          (publisher, payload) => {
            if (publisher !== participantId || !payload) return;
            try {
              const event: unknown = JSON.parse(payload);
              if (
                typeof event === 'object' &&
                event !== null &&
                'conversationId' in event &&
                event.conversationId === conversationId
              ) {
                void queryClient.invalidateQueries({ queryKey });
              }
            } catch {
              // Ignore malformed notifications. The API remains the source of chat history.
            }
          },
        );
        if (cancelled) {
          await connection.close();
          return;
        }
        rtmConnection.current = connection;
      } catch (error) {
        if (!cancelled) {
          logRtmFailure('login', error);
        }
      }
    };
    void openConnection();
    return () => {
      cancelled = true;
      rtmConnection.current = null;
      if (connection) {
        void connection
          .close()
          .catch((error: unknown) => console.warn('[chat] Agora RTM disconnect failed', error));
      }
    };
  }, [conversationId, participantId, queryClient, queryKey, rtmCredentialsQuery.data]);

  return {
    session,
    messagesQuery,
    draft,
    setDraft,
    sendMutation,
    isStarting,
    startCall,
  };
}
