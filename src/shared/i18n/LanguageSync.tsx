import * as SecureStore from 'expo-secure-store';
import { useEffect, useState, type ReactNode } from 'react';

import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { useProfilePortrait } from '@/shared/profile/hooks/useProfilePortrait';
import { isAppLanguage, setAppLanguage } from '@/shared/i18n';

const storageKey = 'kanya.app-language';

function saveLanguage(code: string) {
  if (!isAppLanguage(code)) return;
  setAppLanguage(code);
  void SecureStore.setItemAsync(storageKey, code).catch(() => undefined);
}

export function LanguageSync({ children }: { children: ReactNode }) {
  const { profile } = useProfilePortrait();
  const [ready, setReady] = useState(false);
  const preferred = profile.data?.preferredLanguage?.code;

  useEffect(() => {
    let mounted = true;
    void SecureStore.getItemAsync(storageKey)
      .then((stored) => {
        if (mounted && isAppLanguage(stored)) setAppLanguage(stored);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (ready && preferred) saveLanguage(preferred);
  }, [preferred, ready]);

  return ready ? children : <LoadingIndicator />;
}
