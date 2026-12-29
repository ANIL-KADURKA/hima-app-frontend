import { useLocalSearchParams } from 'expo-router';

import { ConversationScreen } from '@/shared/social/screens/ConversationScreen';
import { readRouteParam } from '@/shared/utils/routeParams';

export default function ConversationRoute() {
  const params = useLocalSearchParams<{
    conversationId: string;
    participantId: string;
    participantDeleted?: string;
    name: string;
  }>();
  const conversationId = readRouteParam(params.conversationId);

  return (
    <ConversationScreen
      key={conversationId}
      conversationId={conversationId}
      participantId={readRouteParam(params.participantId)}
      readOnly={params.participantDeleted === '1'}
      name={readRouteParam(params.name)}
    />
  );
}
