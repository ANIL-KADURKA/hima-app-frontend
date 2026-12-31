import { i18n } from '@/shared/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { clearLocalAuthSession } from '@/auth/hooks/useLogoutMutation';
import type { AuthSession } from '@/auth/types/session';
import {
  cancelAccountDeletion,
  getAccountDeletion,
  submitAccountDeletion,
  type AccountDeletionSubmission,
} from '@/shared/profile/api/accountDeletionApi';

export function useAccountDeletion() {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const queryKey = ['users', 'account-deletion', session?.user.id] as const;
  const updateSession = (next: AuthSession | null) =>
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, next);

  function requireSession() {
    if (!session) throw new Error(i18n.t('account.deletion.signIn'));
    return session;
  }

  const status = useQuery({
    queryKey,
    queryFn: () => getAccountDeletion(requireSession(), updateSession),
    enabled: Boolean(session),
  });
  const submit = useMutation({
    mutationFn: (submission: AccountDeletionSubmission) =>
      submitAccountDeletion(requireSession(), submission, updateSession),
    onSuccess: async (next) => {
      if (next.status === 'deleted') {
        await clearLocalAuthSession();
        await queryClient.cancelQueries();
        queryClient.clear();
        updateSession(null);
      } else {
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData(queryKey, next);
      }
    },
  });
  const cancel = useMutation({
    mutationFn: () => cancelAccountDeletion(requireSession(), updateSession),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return { status, submit, cancel };
}
