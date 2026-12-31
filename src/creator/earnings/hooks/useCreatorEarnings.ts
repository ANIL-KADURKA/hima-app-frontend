import { i18n } from '@/shared/i18n';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getCreatorEarnings } from '@/creator/earnings/api/creatorEarningsApi';

const rupees = () => new Intl.NumberFormat(i18n.locale, { style: 'currency', currency: 'INR' });

export function formatCreatorEarnings(paise: number) {
  return rupees().format(paise / 100);
}

export function useCreatorEarnings() {
  const { data: session } = useAuthSession();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ['payments', 'creator-earnings', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getCreatorEarnings(session, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    enabled: Boolean(session),
  });
}
