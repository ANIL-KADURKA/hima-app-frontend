import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import * as Crypto from 'expo-crypto';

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
import type { ChatMessage } from '@/shared/social/api/chatApi';
import { connectAgoraRtm, type AgoraRtmConnection } from '@/shared/communications/agoraRtm';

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
  const [rtmConnection, setRtmConnection] = useState<AgoraRtmConnection | null>(null);
  const [rtmError, setRtmError] = useState(false);
  const sessionUpdate = (nextSession: typeof session) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
  };
  const queryKey = useMemo(
    () => ['communications', 'messages', session?.user.id, conversationId] as const,
    [conversationId, session?.user.id],
  );
  const messagesQuery = useQuery({
    queryKey,
    queryFn: () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getConversationMessages(session, conversationId, sessionUpdate);
    },
    enabled: Boolean(session && conversationId),
    refetchInterval: focused ? 4000 : false,
  });
  const rtmCredentialsQuery = useQuery({
    queryKey: ['communications', 'chat-token', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getAgoraChatCredentials(session, sessionUpdate);
    },
    enabled: Boolean(session && participantId),
    staleTime: 50 * 60 * 1000,
  });
  const inboxKey = SOCIAL_QUERY_KEYS.inbox(session?.user.id);
  const {
    mutate: markRead,
    variables: lastMarkedId,
    isPending: isMarkingRead,
  } = useMutation({
    mutationFn: (messageId: string) => {
      if (!session) throw new Error('An authenticated session is required.');
      return markConversationRead(session, conversationId, messageId, sessionUpdate);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: inboxKey, refetchType: 'none' }),
    retry: 1,
  });
  const latestId = messagesQuery.data?.at(-1)?.id;
  useEffect(() => {
    if (focused && atLatest && latestId && latestId !== lastMarkedId && !isMarkingRead) {
      markRead(latestId);
    }
  }, [atLatest, focused, isMarkingRead, lastMarkedId, latestId, markRead]);

  const sendMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (!session) throw new Error('An authenticated session is required.');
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
      setDraft('');
      if (participantId && rtmConnection) {
        void rtmConnection
          .publish(participantId, JSON.stringify({ conversationId, messageId: message.id }))
          .then(() => setRtmError(false))
          .catch(() => setRtmError(true));
      }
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
              setRtmError(true);
            }
          },
        );
        if (cancelled) {
          await connection.close();
          return;
        }
        setRtmConnection(connection);
        setRtmError(false);
      } catch {
        if (!cancelled) setRtmError(true);
      }
    };
    void openConnection();
    return () => {
      cancelled = true;
      setRtmConnection(null);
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
    rtmError,
    draft,
    setDraft,
    sendMutation,
    isStarting,
    startCall,
  };
}
