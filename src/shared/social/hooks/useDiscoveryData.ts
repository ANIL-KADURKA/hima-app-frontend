import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  getDirectoryUsers,
  getFriendRequests,
  getFriends,
  getInterestCategories,
  getMyInterestCategories,
  sendFriendRequest,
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
    staleTime: 0,
    refetchOnMount: 'always',
  });
  const selectedCategoriesQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profileInterestIds(userId),
    queryFn: () => getMyInterestCategories(requireSession(), updateSession),
    enabled: Boolean(session),
    staleTime: 0,
    refetchOnMount: 'always',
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
    queryKey: SOCIAL_QUERY_KEYS.directory(userId, role, filterKey),
    queryFn: () => {
      const activeSession = requireSession();
      if (typeof activeFilter !== 'string') {
        return getDirectoryUsers(activeSession, role, updateSession, {
          category: activeFilter.category.code,
        });
      }
      return getDirectoryUsers(activeSession, role, updateSession, {
        sortNew: activeFilter === 'new',
      });
    },
    enabled: Boolean(session) && activeFilter !== 'chats',
    staleTime: 30_000,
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
    selectedCategoriesQuery,
    friendsQuery,
    outgoingRequestsQuery,
    directoryQuery,
    requestMutation,
  };
}
