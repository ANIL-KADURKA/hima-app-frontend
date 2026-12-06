import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  loadClientProfile,
  saveClientProfile,
  type ClientProfile,
} from '@/client/profile/profileStorage';

const profileQueryKey = (userId: string) => ['client-profile', userId] as const;

export function useClientProfile(userId: string) {
  const queryClient = useQueryClient();
  const queryKey = profileQueryKey(userId);
  const profile = useQuery({
    queryKey,
    queryFn: () => loadClientProfile(userId),
    enabled: userId.length > 0,
  });
  const save = useMutation({
    mutationFn: (nextProfile: ClientProfile) => saveClientProfile(userId, nextProfile),
    onSuccess: (savedProfile) => queryClient.setQueryData(queryKey, savedProfile),
  });

  return { profile, save };
}
