import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AlertProvider } from '@/shared/AlertProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { IncomingCallOverlay } from '@/shared/calls/components/IncomingCallOverlay';
import { LanguageSync } from '@/shared/i18n/LanguageSync';
import { theme } from '@/shared/theme';

export default function RootLayout() {
  return (
    <QueryProvider>
      <LanguageSync>
        <AlertProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.colors.surface },
            }}
          />
          <IncomingCallOverlay />
        </AlertProvider>
      </LanguageSync>
    </QueryProvider>
  );
}
