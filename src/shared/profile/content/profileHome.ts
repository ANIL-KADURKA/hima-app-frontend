import type { Href } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { i18n } from '@/shared/i18n';

export type ProfileAction = {
  title: string;
  subtitle: string;
  route?: Href;
  icon:
    | 'support'
    | 'account'
    | 'language'
    | 'terms'
    | 'refund'
    | 'community'
    | 'warning'
    | 'block'
    | 'notifications';
};

export type Shortcut = {
  title: string;
  icon: 'refer' | 'privacy';
  route?: Href;
  color: string;
  backgroundColor: string;
};

export const shortcuts: Shortcut[] = [
  {
    get title() {
      return i18n.t('profile.shortcut.refer');
    },
    icon: 'refer',
    route: APP_ROUTES.referAndEarn,
    color: '#8437E8',
    backgroundColor: '#F4ECFF',
  },
  {
    get title() {
      return i18n.t('profile.shortcut.privacy');
    },
    icon: 'privacy',
    route: APP_ROUTES.privacyPolicy,
    color: '#0875D1',
    backgroundColor: '#EAF4FF',
  },
];

export const settings: ProfileAction[] = [
  {
    get title() {
      return i18n.t('ui.profile.home.support');
    },
    get subtitle() {
      return i18n.t('ui.profile.home.contact.support.and.view.your.requests');
    },
    icon: 'support',
    route: APP_ROUTES.support,
  },
  {
    get title() {
      return i18n.t('profile.setting.terms');
    },
    get subtitle() {
      return i18n.t('profile.setting.termsDescription');
    },
    icon: 'terms',
    route: APP_ROUTES.termsAndConditions,
  },
  {
    get title() {
      return i18n.t('profile.setting.refund');
    },
    get subtitle() {
      return i18n.t('profile.setting.refundDescription');
    },
    icon: 'refund',
    route: APP_ROUTES.refundAndCancellation,
  },
  {
    get title() {
      return i18n.t('profile.setting.community');
    },
    get subtitle() {
      return i18n.t('profile.setting.communityDescription');
    },
    icon: 'community',
    route: APP_ROUTES.communityGuidelines,
  },
  {
    get title() {
      return i18n.t('profile.setting.warnings');
    },
    get subtitle() {
      return i18n.t('profile.setting.warningsDescription');
    },
    icon: 'warning',
    route: APP_ROUTES.myWarnings,
  },
  {
    get title() {
      return i18n.t('profile.setting.blocklist');
    },
    get subtitle() {
      return i18n.t('profile.setting.blocklistDescription');
    },
    icon: 'block',
    route: APP_ROUTES.blocklist,
  },
  {
    get title() {
      return i18n.t('profile.setting.notifications');
    },
    get subtitle() {
      return i18n.t('profile.setting.notificationsDescription');
    },
    icon: 'notifications',
  },
];

export const profileHomeContent = {
  get title() {
    return i18n.t('profile.title');
  },
  get subtitle() {
    return i18n.t('profile.subtitle');
  },
  get settingsTitle() {
    return i18n.t('profile.settingsTitle');
  },
  get dnd() {
    return i18n.t('profile.setting.dnd');
  },
  get dndDescription() {
    return i18n.t('profile.setting.dndDescription');
  },
  get appLanguage() {
    return i18n.t('ui.profile.home.app.language');
  },
  get appLanguageDescription() {
    return i18n.t('ui.profile.home.choose.the.language.used.by.kanya');
  },
  get accountManagement() {
    return i18n.t('ui.profile.home.account.management');
  },
  get accountManagementDescription() {
    return i18n.t('ui.profile.home.logout.or.manage.your.account');
  },
  get loadFailed() {
    return i18n.t('profile.preferencesLoadFailed');
  },
  get saveFailed() {
    return i18n.t('profile.preferencesSaveFailed');
  },
  get retry() {
    return i18n.t('profile.retry');
  },
  get unavailableTitle() {
    return i18n.t('profile.unavailableTitle');
  },
  get unavailable() {
    return i18n.t('profile.unavailable');
  },
  get manageProfile() {
    return i18n.t('profile.manageProfile');
  },
  get editProfile() {
    return i18n.t('client.profile.edit');
  },
} as const;
