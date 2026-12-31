import { i18n } from '@/shared/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  getProfilePortrait,
  saveProfilePortrait,
  type ProfilePortraitUpdate,
} from '@/shared/profile/api/portraitApi';

export function useProfilePortrait() {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const userId = session?.user.id;
  const queryKey = ['profile-portrait', userId] as const;
  const onSessionUpdate = (next: AuthSession | null) =>
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, next);
  function requireSession() {
    if (!session) throw new Error(i18n.t('auth.session.required'));
    return session;
  }
  const profile = useQuery({
    queryKey,
    queryFn: () => getProfilePortrait(requireSession(), onSessionUpdate),
    enabled: Boolean(session),
    staleTime: 30_000,
  });
  const save = useMutation({
    mutationFn: ({
      update,
      photoUri,
    }: {
      update: ProfilePortraitUpdate;
      photoUri: string | null;
    }) => saveProfilePortrait(requireSession(), update, photoUri, onSessionUpdate),
    onSuccess: (next) => {
      queryClient.setQueryData(queryKey, next);
      queryClient.setQueryData<AuthSession | null>(AUTH_QUERY_KEYS.session, (current) =>
        current
          ? {
              ...current,
              user: {
                ...current.user,
                full_name: next.fullName,
                phone_number: next.phoneNumber,
              },
            }
          : current,
      );
      void queryClient.invalidateQueries({ queryKey: ['social'] });
      void queryClient.invalidateQueries({ queryKey: ['communications', 'inbox'] });
    },
  });

  return { userId, profile, save };
}
