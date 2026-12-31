import { i18n } from '@/shared/i18n';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getCurrentUser } from '@/auth/api/currentUserApi';
import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';

export function useCurrentUser() {
  const queryClient = useQueryClient();
  const { data: session, isPending: isSessionPending, error: sessionError } = useAuthSession();
  const currentUser = useQuery({
    queryKey: ['users', 'me', session?.session_id],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getCurrentUser(session, (nextSession) => {
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
      });
    },
    enabled: Boolean(session),
    staleTime: 60_000,
  });

  return { session, isSessionPending, sessionError, currentUser };
}
