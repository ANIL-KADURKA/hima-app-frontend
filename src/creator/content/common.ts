import { i18n } from '@/shared/i18n';
export const creatorContent = {
  get roleLabel() {
    return i18n.t('auth.gender.creator');
  },
} as const;
