import { i18n } from '@/shared/i18n';

export const clientProfileContent = {
  tabs: {
    home: i18n.t('client.tabs.home'),
    recent: i18n.t('client.tabs.recent'),
    friends: i18n.t('client.tabs.friends'),
    profile: i18n.t('client.tabs.profile'),
  },
} as const;
