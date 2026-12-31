import { i18n } from '@/shared/i18n';
import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';
import {
  getInterestCategories,
  getMyInterestCategories,
  replaceMyInterestCategories,
} from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useMyInterestCategories() {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const userId = session?.user.id;
  const updateSession = useCallback<AuthSessionUpdateHandler>(
    (nextSession) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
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
  const selectedQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profileInterestIds(userId),
    queryFn: () => getMyInterestCategories(requireSession(), updateSession),
    enabled: Boolean(session),
    staleTime: 0,
    refetchOnMount: 'always',
  });
  const saveMutation = useMutation({
    mutationFn: (categoryIds: string[]) =>
      replaceMyInterestCategories(requireSession(), categoryIds, updateSession),
    onSuccess: (categories) => {
      queryClient.setQueryData(SOCIAL_QUERY_KEYS.profileInterestIds(userId), categories);
      void queryClient.invalidateQueries({ queryKey: ['social', 'profile'] });
    },
  });

  return { session, categoriesQuery, selectedQuery, saveMutation };
}
