import { useLocalSearchParams } from 'expo-router';

import { ConversationScreen } from '@/shared/social/screens/ConversationScreen';

export default function ConversationRoute() {
  const params = useLocalSearchParams<{
    conversationId: string;
    participantId: string;
    name: string;
  }>();
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

  return (
    <ConversationScreen
      key={first(params.conversationId)}
      conversationId={first(params.conversationId)}
      participantId={first(params.participantId)}
      name={first(params.name)}
    />
  );
}
