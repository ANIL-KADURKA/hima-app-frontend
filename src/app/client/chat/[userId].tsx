import { useLocalSearchParams } from 'expo-router';

import { ChatEntryScreen } from '@/shared/social/screens/ChatEntryScreen';
import { readRouteParam } from '@/shared/utils/routeParams';

export default function ClientChatRoute() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  return <ChatEntryScreen userId={readRouteParam(userId)} appRole="client" />;
}
