import { i18n } from '@/shared/i18n';
import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import { getFollowing, unfollowUser } from '@/shared/social/api/socialApi';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';
import { useFriendConnections } from '@/shared/social/hooks/useFriendConnections';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import type { FriendsTab } from '@/shared/social/utils/friends';

export function useFriendsData(activeTab: FriendsTab) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const userId = session?.user.id;
  const updateSession = useCallback<AuthSessionUpdateHandler>(
    (nextSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
    },
    [queryClient],
  );
  const requireSession = useCallback((): AuthSession => {
    if (!session) throw new Error(i18n.t('auth.session.required'));
    return session;
  }, [session]);

  const {
    friendsQuery,
    incomingQuery: incomingRequestsQuery,
    outgoingQuery: sentRequestsQuery,
    requestMutation,
  } = useFriendConnections();
  const followingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.following(userId),
    queryFn: () => getFollowing(requireSession(), updateSession),
    enabled: Boolean(session) && activeTab === 'favourites',
    staleTime: 30_000,
  });
  const unfollowMutation = useMutation({
    mutationFn: (targetUserId: string) =>
      unfollowUser(requireSession(), targetUserId, updateSession),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.following(userId) }),
  });

  const activeQuery =
    activeTab === 'friends'
      ? friendsQuery
      : activeTab === 'favourites'
        ? followingQuery
        : activeTab === 'requests'
          ? incomingRequestsQuery
          : sentRequestsQuery;

  return {
    friendsQuery,
    followingQuery,
    incomingRequestsQuery,
    sentRequestsQuery,
    requestMutation,
    unfollowMutation,
    activeQuery,
  };
}
