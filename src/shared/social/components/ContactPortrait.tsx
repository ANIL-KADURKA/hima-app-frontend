import type { ComponentProps } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { getPublicUserProfile } from '@/shared/social/api/socialApi';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

type ContactPortraitProps = ComponentProps<typeof DirectoryPortrait>;

export function ContactPortrait(props: ContactPortraitProps) {
  const { user } = props;
  if (user.defaultPortrait || user.photoUrl || user.avatar) {
    return <DirectoryPortrait {...props} />;
  }

  // Older list responses omit portrait fields. Fetch only when they are missing.
  return <ProfilePortraitFallback {...props} />;
}

function ProfilePortraitFallback({ user, ...props }: ContactPortraitProps) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const { data: profile } = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profile(session?.user.id, user.id),
    queryFn: () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getPublicUserProfile(session, user.id, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    enabled: Boolean(session && user.id),
    staleTime: 5 * 60_000,
  });

  return <DirectoryPortrait {...props} user={profile ?? user} />;
}
