import { i18n } from '@/shared/i18n';
import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';
import {
  getCoinPackages,
  getPurchases,
  getWallet,
  getWalletTransactions,
} from '@/shared/wallet/api/walletApi';

function useWalletQueries() {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const update = useCallback<AuthSessionUpdateHandler>(
    (next) => queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
    [queryClient],
  );
  const requireSession = useCallback((): AuthSession => {
    if (!session) throw new Error(i18n.t('auth.session.required'));
    return session;
  }, [session]);
  const options = { enabled: Boolean(session), staleTime: 0, refetchOnMount: 'always' as const };
  return { session, update, requireSession, options };
}

export function useWalletOverview() {
  const { session, update, requireSession, options } = useWalletQueries();
  return useQuery({
    queryKey: ['payments', 'wallet', session?.user.id],
    queryFn: () => getWallet(requireSession(), update),
    ...options,
  });
}

export function useCoinPackages() {
  const { update, requireSession, options } = useWalletQueries();
  return useQuery({
    queryKey: ['payments', 'packages'],
    queryFn: () => getCoinPackages(requireSession(), update),
    ...options,
  });
}

export function usePurchaseHistory() {
  const { session, update, requireSession, options } = useWalletQueries();
  return useQuery({
    queryKey: ['payments', 'purchases', session?.user.id],
    queryFn: () => getPurchases(requireSession(), update),
    ...options,
  });
}

export function useCoinActivity() {
  const { session, update, requireSession, options } = useWalletQueries();
  return useQuery({
    queryKey: ['payments', 'transactions', session?.user.id],
    queryFn: () => getWalletTransactions(requireSession(), update),
    ...options,
  });
}
