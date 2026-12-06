import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { ProfileHomeScreen } from '@/shared/profile/screens/ProfileHomeScreen';

export function ClientProfileScreen() {
  const router = useRouter();
  return <ProfileHomeScreen onManageProfile={() => router.push(APP_ROUTES.editProfile)} />;
}
