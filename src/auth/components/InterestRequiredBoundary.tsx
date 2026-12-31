import { i18n, useAppLocale } from '@/shared/i18n';
import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { APP_ROUTES } from '@/routes';
import { AccountAccessError } from '@/shared/components/AccountAccessError';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { useMyInterestCategories } from '@/shared/social/hooks/useMyInterestCategories';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function InterestRequiredBoundary({ children }: { children: ReactNode }) {
  useAppLocale();
  const { session, selectedQuery } = useMyInterestCategories();
  const skippedQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.interestOnboardingSkipped(session?.session_id),
    queryFn: () => false,
    initialData: false,
    enabled: false,
  });

  if (selectedQuery.isPending) return <LoadingIndicator />;
  if (selectedQuery.isError) {
    return (
      <AccountAccessError
        message={i18n.t(
          'ui.interest.required.boundary.could.not.load.your.interests.please.try.again',
        )}
        onRetry={() => void selectedQuery.refetch()}
        isRetrying={selectedQuery.isFetching}
      />
    );
  }
  if (selectedQuery.data.length === 0 && !skippedQuery.data) {
    return <Redirect href={APP_ROUTES.interests} />;
  }

  return children;
}
