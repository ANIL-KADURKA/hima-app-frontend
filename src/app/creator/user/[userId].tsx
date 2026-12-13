import { useLocalSearchParams } from 'expo-router';

import { PublicUserProfileScreen } from '@/shared/social/screens/PublicUserProfileScreen';
import { readRouteParam } from '@/shared/utils/routeParams';

export default function CreatorPublicUserProfileRoute() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  return (
    <PublicUserProfileScreen userId={readRouteParam(userId)} appRole="creator" />
  );
}
