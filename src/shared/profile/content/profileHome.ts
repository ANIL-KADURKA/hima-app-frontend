import { i18n } from '@/shared/i18n';

export type ProfileAction = {
  title: string;
  subtitle: string;
  icon: 'terms' | 'refund' | 'community' | 'warning' | 'block' | 'notifications';
};

export type Shortcut = {
  title: string;
  icon: 'wallet' | 'transactions' | 'refer' | 'privacy';
  color: string;
  backgroundColor: string;
};

export const shortcuts: Shortcut[] = [
  {
    title: i18n.t('profile.shortcut.wallet'),
    icon: 'wallet',
    color: '#F00087',
    backgroundColor: '#FFF0F7',
  },
  {
    title: i18n.t('profile.shortcut.transactions'),
    icon: 'transactions',
    color: '#08A879',
    backgroundColor: '#E8FBF5',
  },
  {
    title: i18n.t('profile.shortcut.refer'),
    icon: 'refer',
    color: '#8437E8',
    backgroundColor: '#F4ECFF',
  },
  {
    title: i18n.t('profile.shortcut.privacy'),
    icon: 'privacy',
    color: '#0875D1',
    backgroundColor: '#EAF4FF',
  },
];

export const settings: ProfileAction[] = [
  {
    title: i18n.t('profile.setting.terms'),
    subtitle: i18n.t('profile.setting.termsDescription'),
    icon: 'terms',
  },
  {
    title: i18n.t('profile.setting.refund'),
    subtitle: i18n.t('profile.setting.refundDescription'),
    icon: 'refund',
  },
  {
    title: i18n.t('profile.setting.community'),
    subtitle: i18n.t('profile.setting.communityDescription'),
    icon: 'community',
  },
  {
    title: i18n.t('profile.setting.warnings'),
    subtitle: i18n.t('profile.setting.warningsDescription'),
    icon: 'warning',
  },
  {
    title: i18n.t('profile.setting.blocklist'),
    subtitle: i18n.t('profile.setting.blocklistDescription'),
    icon: 'block',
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
  loadFailed: i18n.t('profile.preferencesLoadFailed'),
  saveFailed: i18n.t('profile.preferencesSaveFailed'),
  retry: i18n.t('profile.retry'),
  unavailableTitle: i18n.t('profile.unavailableTitle'),
  unavailable: i18n.t('profile.unavailable'),
  manageProfile: i18n.t('profile.manageProfile'),
  editProfile: i18n.t('client.profile.edit'),
} as const;
