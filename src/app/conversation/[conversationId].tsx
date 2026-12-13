import { useLocalSearchParams } from 'expo-router';

import { ConversationScreen } from '@/shared/social/screens/ConversationScreen';
import { readRouteParam } from '@/shared/utils/routeParams';

export default function ConversationRoute() {
  const params = useLocalSearchParams<{
    conversationId: string;
    participantId: string;
    name: string;
  }>();
  return (
    <ConversationScreen
      conversationId={readRouteParam(params.conversationId)}
      participantId={readRouteParam(params.participantId)}
      name={readRouteParam(params.name)}
    />
  );
}
