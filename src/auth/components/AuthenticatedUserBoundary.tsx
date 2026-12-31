import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';

import type { AuthSession } from '@/auth/types/session';
import type { CurrentUser } from '@/auth/api/currentUserApi';
import { useCurrentUser } from '@/auth/hooks/useCurrentUser';
import { APP_ROUTES } from '@/routes';
import { AccountAccessError } from '@/shared/components/AccountAccessError';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { i18n, useAppLocale } from '@/shared/i18n';

type AuthenticatedUserContext = {
  session: AuthSession;
  currentUser: CurrentUser;
  refetchCurrentUser: () => void;
};

type AuthenticatedUserBoundaryProps = {
  children: (context: AuthenticatedUserContext) => ReactNode;
};

export function AuthenticatedUserBoundary({ children }: AuthenticatedUserBoundaryProps) {
  useAppLocale();
  const { session, isSessionPending, currentUser } = useCurrentUser();

  if (isSessionPending) return <LoadingIndicator />;
  if (!session) return <Redirect href={APP_ROUTES.register} />;
  if (currentUser.isPending) return <LoadingIndicator />;
  if (currentUser.error) {
    return (
      <AccountAccessError
        message={i18n.t('account.roleLoadFailed')}
        onRetry={() => void currentUser.refetch()}
        isRetrying={currentUser.isFetching}
      />
    );
  }

  return children({
    session,
    currentUser: currentUser.data,
    refetchCurrentUser: () => void currentUser.refetch(),
  });
}
