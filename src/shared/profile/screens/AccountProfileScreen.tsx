import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { useProfilePortrait } from '@/shared/profile/hooks/useProfilePortrait';
import { ProfileHomeScreen } from '@/shared/profile/screens/ProfileHomeScreen';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';

export function AccountProfileScreen({ role }: { role: 'client' | 'creator' }) {
  const router = useRouter();
  const { userId, profile } = useProfilePortrait();
  const portrait = profile.data;
  return (
    <ProfileHomeScreen
      username={portrait?.username}
      avatar={
        userId && portrait ? (
          <DirectoryPortrait
            size={64}
            user={{
              id: userId,
              fullName: null,
              username: portrait.username,
              photoUrl: portrait.mode === 'photo' ? portrait.photoUrl : null,
              avatar: portrait.mode === 'avatar' ? portrait.avatar : null,
            }}
          />
        ) : undefined
      }
      onManageProfile={() =>
        router.push(role === 'client' ? APP_ROUTES.editProfile : APP_ROUTES.creatorEditProfile)
      }
      onManageInterests={() => router.push(APP_ROUTES.editInterests)}
    />
  );
}
