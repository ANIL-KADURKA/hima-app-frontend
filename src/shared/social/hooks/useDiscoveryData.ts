import { i18n } from '@/shared/i18n';
import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  getDirectoryUsers,
  getInterestCategories,
  getMyInterestCategories,
  type DirectoryRole,
} from '@/shared/social/api/socialApi';
import { useFriendConnections } from '@/shared/social/hooks/useFriendConnections';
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
    if (!session) throw new Error(i18n.t('auth.session.required'));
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
  const {
    friendsQuery,
    incomingQuery,
    outgoingQuery: outgoingRequestsQuery,
    requestMutation,
  } = useFriendConnections();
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

  return {
    session,
    categoriesQuery,
    selectedCategoriesQuery,
    friendsQuery,
    incomingQuery,
    outgoingRequestsQuery,
    directoryQuery,
    requestMutation,
  };
}
