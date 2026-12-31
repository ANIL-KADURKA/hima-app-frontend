import { i18n } from '@/shared/i18n';
import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getCallHistory } from '@/shared/calls/api/callsApi';
import type { CallHistoryCategory } from '@/shared/calls/api/callsApi';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

export function useRecentCalls(category: CallHistoryCategory) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const updateSession = useCallback<AuthSessionUpdateHandler>(
    (nextSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
    },
    [queryClient],
  );
  const callsQuery = useQuery({
    queryKey: ['communications', 'calls', session?.user.id, category],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getCallHistory(session, category, updateSession);
    },
    enabled: Boolean(session),
    staleTime: 30_000,
  });

  return callsQuery;
}
