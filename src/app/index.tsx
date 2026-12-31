import { Redirect } from 'expo-router';

import { AuthenticatedUserBoundary } from '@/auth/components/AuthenticatedUserBoundary';
import { APP_ROUTES } from '@/routes';
import { getAccountDestination } from '@/auth/utils/accountDestination';
import { AccountAccessError } from '@/shared/components/AccountAccessError';
import { i18n, useAppLocale } from '@/shared/i18n';
import { InterestRequiredBoundary } from '@/auth/components/InterestRequiredBoundary';

export default function Index() {
  useAppLocale();
  return (
    <AuthenticatedUserBoundary>
      {({ currentUser, refetchCurrentUser }) => {
        if (!currentUser.onboardingComplete) {
          return <Redirect href={APP_ROUTES.gender} />;
        }

        const destination = getAccountDestination(currentUser.roleCodes);
        if (!destination) {
          return (
            <AccountAccessError
              message={i18n.t('account.roleUnavailable')}
              onRetry={refetchCurrentUser}
            />
          );
        }
        return (
          <InterestRequiredBoundary>
            <Redirect href={destination} />
          </InterestRequiredBoundary>
        );
      }}
    </AuthenticatedUserBoundary>
  );
}
