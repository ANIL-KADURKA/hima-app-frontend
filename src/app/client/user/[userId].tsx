import { useLocalSearchParams } from 'expo-router';

import { PublicUserProfileScreen } from '@/shared/social/screens/PublicUserProfileScreen';

export default function ClientPublicUserProfileRoute() {
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  return (
    <PublicUserProfileScreen userId={typeof userId === 'string' ? userId : ''} appRole="client" />
  );
}
