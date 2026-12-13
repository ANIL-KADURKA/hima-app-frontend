import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  followUser,
  getChatContacts,
  getDirectoryUsers,
  getFriendRequests,
  getFriends,
  getFollowing,
  getInterestCategories,
  sendFriendRequest,
  unfollowUser,
  type DirectoryRole,
  type FriendRequest,
} from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import { getDiscoveryFilterKey, type DiscoveryFilter } from '@/shared/social/utils/discovery';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

export function useDiscoveryData(role: DirectoryRole, activeFilter: DiscoveryFilter) {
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

  const categoriesQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.categories,
    queryFn: () => getInterestCategories(requireSession(), updateSession),
    enabled: Boolean(session),
    staleTime: 300_000,
  });
  const followingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.following(userId),
    queryFn: () => getFollowing(requireSession(), updateSession),
    enabled: Boolean(session),
    staleTime: 30_000,
  });
  const friendsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.friends(userId),
    queryFn: () => getFriends(requireSession(), updateSession),
    enabled: Boolean(session),
    staleTime: 30_000,
  });
  const outgoingRequestsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(userId, 'outgoing'),
    queryFn: () => getFriendRequests(requireSession(), 'outgoing', updateSession),
    enabled: Boolean(session),
    staleTime: 30_000,
  });
  const filterKey = getDiscoveryFilterKey(activeFilter);
  const directoryQuery = useQuery({
    queryKey:
      activeFilter === 'chats'
        ? SOCIAL_QUERY_KEYS.chatContacts(userId)
        : SOCIAL_QUERY_KEYS.directory(userId, role, filterKey),
    queryFn: () => {
      const activeSession = requireSession();
      if (activeFilter === 'chats') return getChatContacts(activeSession, updateSession);
      if (typeof activeFilter !== 'string') {
        return getDirectoryUsers(activeSession, role, updateSession, {
          category: activeFilter.category.code,
        });
      }
      return getDirectoryUsers(activeSession, role, updateSession, {
        sortNew: activeFilter === 'new',
      });
    },
    enabled: Boolean(session),
    staleTime: 30_000,
  });

  const followMutation = useMutation({
    mutationFn: ({ userId: targetId, isFollowing }: { userId: string; isFollowing: boolean }) => {
      const activeSession = requireSession();
      return isFollowing
        ? unfollowUser(activeSession, targetId, updateSession)
        : followUser(activeSession, targetId, updateSession);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.following(userId) }),
  });
  const requestMutation = useMutation({
    mutationFn: (targetUserId: string) =>
      sendFriendRequest(requireSession(), targetUserId, updateSession),
    onSuccess: (request) => {
      queryClient.setQueryData<FriendRequest[]>(
        SOCIAL_QUERY_KEYS.requests(userId, 'outgoing'),
        (currentRequests) => [request, ...(currentRequests ?? [])],
      );
      void queryClient.invalidateQueries({
        queryKey: SOCIAL_QUERY_KEYS.requests(userId, 'outgoing'),
      });
    },
  });

  return {
    session,
    categoriesQuery,
    followingQuery,
    friendsQuery,
    outgoingRequestsQuery,
    directoryQuery,
    followMutation,
    requestMutation,
  };
}
