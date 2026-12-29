import { AuthenticatedUserBoundary } from '@/auth/components/AuthenticatedUserBoundary';
import { DeleteAccountScreen } from '@/shared/profile/screens/DeleteAccountScreen';

export default function DeleteAccountRoute() {
  return <AuthenticatedUserBoundary>{() => <DeleteAccountScreen />}</AuthenticatedUserBoundary>;
}
