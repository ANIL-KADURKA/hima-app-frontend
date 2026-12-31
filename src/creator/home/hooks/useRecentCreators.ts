import { i18n } from '@/shared/i18n';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getRecentCreators } from '@/shared/social/api/socialApi';

export function useRecentCreators() {
  const { data: session } = useAuthSession();
  const queryClient = useQueryClient();
  const focused = useIsFocused();

  return useQuery({
    queryKey: ['social', 'recent-creators', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getRecentCreators(session, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    enabled: Boolean(session && focused),
    refetchInterval: 60_000,
  });
}
