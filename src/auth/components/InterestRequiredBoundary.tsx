import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { APP_ROUTES } from '@/routes';
import { AccountAccessError } from '@/shared/components/AccountAccessError';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { useMyInterestCategories } from '@/shared/social/hooks/useMyInterestCategories';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function InterestRequiredBoundary({ children }: { children: ReactNode }) {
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
        message="Could not load your interests. Please try again."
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
