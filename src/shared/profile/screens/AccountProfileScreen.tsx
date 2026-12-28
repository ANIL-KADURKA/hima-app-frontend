import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { useProfilePortrait } from '@/shared/profile/hooks/useProfilePortrait';
import { KanyaDefaultPortrait } from '@/shared/profile/components/KanyaDefaultPortrait';
import { ProfileHomeScreen } from '@/shared/profile/screens/ProfileHomeScreen';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';

export function AccountProfileScreen({ role }: { role: 'client' | 'creator' }) {
  const router = useRouter();
  const { userId, profile } = useProfilePortrait();
  const portrait = profile.data;
  const portraitKey = portrait
    ? `${portrait.mode}:${portrait.photoUrl ?? JSON.stringify(portrait.avatar)}`
    : 'loading';
  return (
    <ProfileHomeScreen
      username={portrait?.username}
      avatar={
        userId && portrait?.mode === 'default' ? (
          <KanyaDefaultPortrait
            key={`default:${portrait.gender}`}
            gender={portrait.gender}
            size={64}
          />
        ) : userId && portrait ? (
          <DirectoryPortrait
            key={portraitKey}
            size={64}
            user={{
              id: userId,
              fullName: portrait.fullName,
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
      onManageAppLanguage={() => router.push(APP_ROUTES.appLanguage)}
      onManageAccount={() => router.push(APP_ROUTES.accountManagement)}
    />
  );
}
