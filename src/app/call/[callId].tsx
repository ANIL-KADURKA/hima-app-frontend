import { useLocalSearchParams } from 'expo-router';

import { ActiveCallScreen } from '@/shared/calls/screens/ActiveCallScreen';

export default function ActiveCallRoute() {
  const params = useLocalSearchParams<{ callId: string; name: string }>();
  const callId = Array.isArray(params.callId) ? (params.callId[0] ?? '') : (params.callId ?? '');
  const name = Array.isArray(params.name) ? (params.name[0] ?? '') : (params.name ?? '');
  return <ActiveCallScreen callId={callId} name={name} />;
}
