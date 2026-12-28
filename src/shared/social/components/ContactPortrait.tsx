import type { ComponentProps } from 'react';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { useContactProfile } from '@/shared/social/hooks/useContactProfile';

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
  const { data: profile } = useContactProfile(user.id);

  return <DirectoryPortrait {...props} user={profile ?? user} />;
}
