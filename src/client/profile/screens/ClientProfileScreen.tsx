import { useRouter } from 'expo-router';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { ProfileAvatar } from '@/client/profile/components/ProfileAvatar';
import { useClientProfile } from '@/client/profile/hooks/useClientProfile';
import { APP_ROUTES } from '@/routes';
import { ProfileHomeScreen } from '@/shared/profile/screens/ProfileHomeScreen';

export function ClientProfileScreen() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const { profile } = useClientProfile(session?.user.id ?? '');
  const avatarId = profile.data?.avatarId;
  return (
    <ProfileHomeScreen
      avatar={avatarId ? <ProfileAvatar avatarId={avatarId} size={64} /> : undefined}
      onManageProfile={() => router.push(APP_ROUTES.editProfile)}
    />
  );
}
