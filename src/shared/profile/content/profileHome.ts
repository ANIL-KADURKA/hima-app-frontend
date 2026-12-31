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
    title: i18n.t('profile.shortcut.refer'),
    icon: 'refer',
    route: APP_ROUTES.referAndEarn,
    color: '#8437E8',
    backgroundColor: '#F4ECFF',
  },
  {
    title: i18n.t('profile.shortcut.privacy'),
    icon: 'privacy',
    route: APP_ROUTES.privacyPolicy,
    color: '#0875D1',
    backgroundColor: '#EAF4FF',
  },
];

export const settings: ProfileAction[] = [
  {
    title: 'Support',
    subtitle: 'Contact support and view your requests',
    icon: 'support',
    route: APP_ROUTES.support,
  },
  {
    title: i18n.t('profile.setting.terms'),
    subtitle: i18n.t('profile.setting.termsDescription'),
    icon: 'terms',
    route: APP_ROUTES.termsAndConditions,
  },
  {
    title: i18n.t('profile.setting.refund'),
    subtitle: i18n.t('profile.setting.refundDescription'),
    icon: 'refund',
    route: APP_ROUTES.refundAndCancellation,
  },
  {
    title: i18n.t('profile.setting.community'),
    subtitle: i18n.t('profile.setting.communityDescription'),
    icon: 'community',
    route: APP_ROUTES.communityGuidelines,
  },
  {
    title: i18n.t('profile.setting.warnings'),
    subtitle: i18n.t('profile.setting.warningsDescription'),
    icon: 'warning',
    route: APP_ROUTES.myWarnings,
  },
  {
    title: i18n.t('profile.setting.blocklist'),
    subtitle: i18n.t('profile.setting.blocklistDescription'),
    icon: 'block',
    route: APP_ROUTES.blocklist,
  },
  {
    title: i18n.t('profile.setting.notifications'),
    subtitle: i18n.t('profile.setting.notificationsDescription'),
    icon: 'notifications',
  },
];

export const profileHomeContent = {
  title: i18n.t('profile.title'),
  subtitle: i18n.t('profile.subtitle'),
  settingsTitle: i18n.t('profile.settingsTitle'),
  dnd: i18n.t('profile.setting.dnd'),
  dndDescription: i18n.t('profile.setting.dndDescription'),
  appLanguage: 'App language',
  appLanguageDescription: 'Choose the language used by KANYA',
  accountManagement: 'Account management',
  accountManagementDescription: 'Logout or manage your account',
  loadFailed: i18n.t('profile.preferencesLoadFailed'),
  saveFailed: i18n.t('profile.preferencesSaveFailed'),
  retry: i18n.t('profile.retry'),
  unavailableTitle: i18n.t('profile.unavailableTitle'),
  unavailable: i18n.t('profile.unavailable'),
  manageProfile: i18n.t('profile.manageProfile'),
  editProfile: i18n.t('client.profile.edit'),
} as const;
