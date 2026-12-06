import { useLocalSearchParams } from 'expo-router';

import { ChatEntryScreen } from '@/shared/social/screens/ChatEntryScreen';

export default function CreatorChatRoute() {
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  return <ChatEntryScreen userId={typeof userId === 'string' ? userId : ''} appRole="creator" />;
}
