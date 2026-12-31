import { i18n } from '@/shared/i18n';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getConversationInbox, markConversationRead } from '@/shared/social/api/chatApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useConversationInbox(enabled = true) {
  const focused = useIsFocused();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const viewerId = session?.user.id;
  const acknowledged = useRef(new Map<string, string>());
  const query = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.inbox(viewerId),
    queryFn: async () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      const updateSession: Parameters<typeof getConversationInbox>[1] = (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next);
      const conversations = await getConversationInbox(session, updateSession);

      if (Platform.OS === 'android' && AppState.currentState === 'active') {
        const pending = conversations
          .filter((chat) => {
            const latest = chat.latestMessage;
            return (
              chat.conversationType === 'one_to_one' &&
              chat.unreadCount > 0 &&
              latest?.id &&
              latest.senderId !== session.user.id &&
              acknowledged.current.get(`${session.user.id}:${chat.id}`) !== latest.id
            );
          })
          .slice(0, 5);
        for (const chat of pending) {
          const messageId = chat.latestMessage?.id;
          if (!messageId) continue;
          const key = `${session.user.id}:${chat.id}`;
          acknowledged.current.set(key, messageId);
          void markConversationRead(session, chat.id, messageId, updateSession, true).catch(() => {
            if (acknowledged.current.get(key) === messageId) acknowledged.current.delete(key);
          });
        }
      }

      return conversations;
    },
    enabled: Boolean(session && focused && enabled),
    refetchInterval: 6000,
  });
  const unreadChats = query.data?.filter((chat) => chat.unreadCount > 0).length ?? 0;
  return { query, viewerId, session, unreadChats };
}
