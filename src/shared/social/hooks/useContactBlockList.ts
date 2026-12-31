import { i18n } from '@/shared/i18n';
import { useIsFocused } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getContactBlockList } from '@/shared/social/api/contactBlockApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useContactBlockList() {
  const { data: session } = useAuthSession();
  const focused = useIsFocused();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: SOCIAL_QUERY_KEYS.blocklist(session?.user.id),
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getContactBlockList(session, (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
      );
    },
    enabled: Boolean(session && focused),
  });
}
