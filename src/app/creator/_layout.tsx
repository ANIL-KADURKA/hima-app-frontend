import { Redirect, Stack } from 'expo-router';

import { AuthenticatedUserBoundary } from '@/auth/components/AuthenticatedUserBoundary';
import { getAccountDestination } from '@/auth/utils/accountDestination';
import { APP_ROUTES } from '@/routes';
import { colors } from '@/shared/theme';
import { InterestRequiredBoundary } from '@/auth/components/InterestRequiredBoundary';

export default function CreatorLayout() {
  return (
    <AuthenticatedUserBoundary>
      {({ currentUser }) => {
        const destination = getAccountDestination(currentUser.roleCodes);
        if (destination !== APP_ROUTES.creator) {
          return <Redirect href={destination ?? APP_ROUTES.home} />;
        }

        return (
          <InterestRequiredBoundary>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.surface },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="user/[userId]" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="chat/[userId]" options={{ animation: 'slide_from_right' }} />
            </Stack>
          </InterestRequiredBoundary>
        );
      }}
    </AuthenticatedUserBoundary>
  );
}
