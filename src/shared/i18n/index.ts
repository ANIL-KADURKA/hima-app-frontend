import { useSyncExternalStore } from 'react';

import { englishMessages } from './locales/en';
import { hi } from './locales/hi';
import { kn } from './locales/kn';
import { ml } from './locales/ml';
import { ta } from './locales/ta';
import { te } from './locales/te';
import type { TranslationKey } from './locales/types';

export type { TranslationKey } from './locales/types';
export type TranslationParameters = Readonly<Record<string, string | number>>;

const languages = { en: englishMessages, hi, te, ta, kn, ml } as const;
export type AppLanguage = keyof typeof languages;
const listeners = new Set<() => void>();
let language: AppLanguage = 'en';

export function isAppLanguage(value: string | null | undefined): value is AppLanguage {
  return value != null && Object.prototype.hasOwnProperty.call(languages, value);
}

export function setAppLanguage(next: AppLanguage) {
  if (language === next) return;
  language = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAppLocale() {
  return useSyncExternalStore(
    subscribe,
    () => language,
    () => 'en' as AppLanguage,
  );
}

function translate(key: TranslationKey, parameters: TranslationParameters = {}): string {
  const translated = languages[language][key];
  const template = translated?.trim() ? translated : englishMessages[key];
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    String(parameters[name] ?? placeholder),
  );
}

export const i18n = {
  get locale() {
    return `${language}-IN`;
  },
  t: translate,
};
