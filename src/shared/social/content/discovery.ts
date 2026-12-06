import { i18n } from '@/shared/i18n';

export const discoveryContent = {
  title: i18n.t('social.home.title'),
  subtitle: i18n.t('social.home.subtitle'),
  chats: i18n.t('social.home.chats'),
  all: i18n.t('social.home.all'),
  new: i18n.t('social.home.new'),
  search: i18n.t('social.home.search'),
  empty: i18n.t('social.home.empty'),
  noResults: i18n.t('social.home.noResults'),
  categoriesFailed: i18n.t('social.home.categoriesFailed'),
  loadFailed: i18n.t('social.home.loadFailed'),
  retry: i18n.t('social.home.retry'),
  follow: i18n.t('social.home.follow'),
  following: i18n.t('social.home.following'),
  addFriend: i18n.t('social.home.addFriend'),
  requestSent: i18n.t('social.home.requestSent'),
  alreadyFriends: i18n.t('social.home.alreadyFriends'),
  statusLoadFailed: i18n.t('social.home.statusLoadFailed'),
  logout: i18n.t('social.home.logout'),
  actionFailed: i18n.t('social.actionFailed'),
} as const;
