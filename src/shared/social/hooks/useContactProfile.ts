import { i18n } from '@/shared/i18n';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getPublicUserProfile } from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useContactProfile(userId: string, enabled = true) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  return useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profile(session?.user.id, userId),
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getPublicUserProfile(session, userId, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    enabled: Boolean(session && userId && enabled),
    staleTime: 5 * 60_000,
  });
}
