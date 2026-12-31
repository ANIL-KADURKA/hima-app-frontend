import { i18n } from '@/shared/i18n';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import {
  getUserPreferences,
  updateCallAvailability,
  updateDoNotDisturb,
} from '@/shared/profile/api/preferencesApi';
import type { UserPreferences } from '@/shared/profile/api/preferencesApi';

const preferencesQueryKey = (userId: string | undefined) =>
  ['users', 'preferences', userId] as const;

export function useProfilePreferences() {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const [dndSaveError, setDndSaveError] = useState(false);
  const userId = session?.user.id;
  const queryKey = preferencesQueryKey(userId);
  const sessionUpdate = (nextSession: typeof session) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
  };

  const preferencesQuery = useQuery({
    queryKey,
    queryFn: () => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return getUserPreferences(session, sessionUpdate);
    },
    enabled: Boolean(session),
    staleTime: 60_000,
  });
  const dndMutation = useMutation({
    mutationFn: (enabled: boolean) => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return updateDoNotDisturb(session, enabled, sessionUpdate);
    },
    onSuccess: (preferences: UserPreferences) => {
      setDndSaveError(false);
      queryClient.setQueryData(queryKey, preferences);
    },
    onError: () => setDndSaveError(true),
  });

  const availabilityMutation = useMutation({
    mutationFn: (availability: { type: 'audio' | 'video'; enabled: boolean }) => {
      if (!session) throw new Error(i18n.t('auth.session.required'));
      return updateCallAvailability(session, availability, sessionUpdate);
    },
    onSuccess: (preferences) => queryClient.setQueryData(queryKey, preferences),
  });

  return {
    user: session?.user,
    preferencesQuery,
    availabilityMutation,
    dndMutation,
    dndSaveError,
    dndEnabled: dndMutation.isPending
      ? dndMutation.variables
      : (preferencesQuery.data?.dndEnabled ?? false),
    toggleDnd: (enabled: boolean) => {
      setDndSaveError(false);
      dndMutation.mutate(enabled);
    },
  };
}
