import { i18n } from '@/shared/i18n';

export const brandContent = {
  name: 'KANYA',
  get tagline() {
    return i18n.t('ui.common.where.feelings.connect');
  },
} as const;

export const symbols = { checkmark: '✓', close: '×', sparkle: '✦' } as const;

export const phoneCountry = {
  get name() {
    return i18n.t('common.country.india');
  },
  flag: '🇮🇳',
  dialCode: '+91',
} as const;
