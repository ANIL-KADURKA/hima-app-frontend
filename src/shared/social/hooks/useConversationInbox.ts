import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getConversationInbox } from '@/shared/social/api/chatApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useConversationInbox(enabled = true) {
  const focused = useIsFocused();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const viewerId = session?.user.id;
  const query = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.inbox(viewerId),
    queryFn: () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getConversationInbox(session, (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
      );
    },
    enabled: Boolean(session && focused && enabled),
    refetchInterval: 6000,
  });
  return { query, viewerId, session };
}
