import { i18n } from '@/shared/i18n';

export const clientHomeContent = {
  get title() {
    return i18n.t('client.home.title');
  },
  get subtitle() {
    return i18n.t('client.home.subtitle');
  },
  get roleLabel() {
    return i18n.t('client.home.role');
  },
  get logout() {
    return i18n.t('auth.logout');
  },
  get loggingOut() {
    return i18n.t('auth.loggingOut');
  },
} as const;
