import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  getFriendRequests,
  getFriends,
  getFollowing,
  respondToFriendRequest,
  unfollowUser,
} from '@/shared/social/api/socialApi';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';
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
    if (!session) throw new Error('An authenticated session is required.');
    return session;
  }, [session]);

  const friendsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.friends(userId),
    queryFn: () => getFriends(requireSession(), updateSession),
    enabled: Boolean(session) && activeTab === 'friends',
    staleTime: 30_000,
  });
  const followingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.following(userId),
    queryFn: () => getFollowing(requireSession(), updateSession),
    enabled: Boolean(session) && activeTab === 'favourites',
    staleTime: 30_000,
  });
  const incomingRequestsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(userId, 'incoming'),
    queryFn: () => getFriendRequests(requireSession(), 'incoming', updateSession),
    enabled: Boolean(session) && activeTab === 'requests',
    staleTime: 30_000,
  });
  const sentRequestsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(userId, 'outgoing'),
    queryFn: () => getFriendRequests(requireSession(), 'outgoing', updateSession),
    enabled: Boolean(session) && activeTab === 'sent',
    staleTime: 30_000,
  });

  const respondMutation = useMutation({
    mutationFn: ({ requestId, action }: { requestId: string; action: 'accept' | 'reject' }) =>
      respondToFriendRequest(requireSession(), requestId, action, updateSession),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: SOCIAL_QUERY_KEYS.requests(userId, 'incoming'),
      });
      void queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.friends(userId) });
    },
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
    respondMutation,
    unfollowMutation,
    activeQuery,
  };
}
