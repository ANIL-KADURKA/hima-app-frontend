import { useLocalSearchParams } from 'expo-router';

import { ActiveCallScreen } from '@/shared/calls/screens/ActiveCallScreen';
import { readRouteParam } from '@/shared/utils/routeParams';

export default function ActiveCallRoute() {
  const params = useLocalSearchParams<{ callId: string; name: string }>();
  const callId = readRouteParam(params.callId);
  const name = readRouteParam(params.name);
  return <ActiveCallScreen callId={callId} name={name} />;
}
