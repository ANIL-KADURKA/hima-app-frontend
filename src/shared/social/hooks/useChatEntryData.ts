import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import { getPublicUserProfile } from '@/shared/social/api/socialApi';
import { useFriendConnections } from '@/shared/social/hooks/useFriendConnections';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

export function useChatEntryData(userId: string) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const viewerId = session?.user.id;
  const updateSession = useCallback<AuthSessionUpdateHandler>(
    (nextSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
    },
    [queryClient],
  );
  const requireSession = useCallback((): AuthSession => {
    if (!session) throw new Error('An authenticated session is required.');
    return session;
  }, [session]);

  const profileQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profile(viewerId, userId),
    queryFn: () => getPublicUserProfile(requireSession(), userId, updateSession),
    enabled: Boolean(session && userId),
  });
  const { friendsQuery, incomingQuery, outgoingQuery, requestMutation } = useFriendConnections();

  return {
    profileQuery,
    friendsQuery,
    outgoingQuery,
    incomingQuery,
    requestMutation,
  };
}
