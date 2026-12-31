import { i18n } from '@/shared/i18n';

export const clientProfileContent = {
  tabs: {
    get home() {
      return i18n.t('client.tabs.home');
    },
    get recent() {
      return i18n.t('client.tabs.recent');
    },
    get friends() {
      return i18n.t('client.tabs.friends');
    },
    get profile() {
      return i18n.t('client.tabs.profile');
    },
  },
} as const;
