import { i18n } from '@/shared/i18n';

export const discoveryContent = {
  get home() {
    return i18n.t('social.home.home');
  },
  get title() {
    return i18n.t('social.home.title');
  },
  get calls() {
    return i18n.t('social.home.calls');
  },
  get chatsSubtitle() {
    return i18n.t('social.home.chatsSubtitle');
  },
  get searchChats() {
    return i18n.t('social.home.searchChats');
  },
  get subtitle() {
    return i18n.t('social.home.subtitle');
  },
  get chats() {
    return i18n.t('social.home.chats');
  },
  get chat() {
    return i18n.t('calls.chat');
  },
  get all() {
    return i18n.t('social.home.all');
  },
  get new() {
    return i18n.t('social.home.new');
  },
  get search() {
    return i18n.t('social.home.search');
  },
  get empty() {
    return i18n.t('social.home.empty');
  },
  get noResults() {
    return i18n.t('social.home.noResults');
  },
  get categoriesFailed() {
    return i18n.t('social.home.categoriesFailed');
  },
  get loadFailed() {
    return i18n.t('social.home.loadFailed');
  },
  get retry() {
    return i18n.t('social.home.retry');
  },
  get follow() {
    return i18n.t('social.home.follow');
  },
  get following() {
    return i18n.t('social.home.following');
  },
  get addFriend() {
    return i18n.t('social.home.addFriend');
  },
  get requestSent() {
    return i18n.t('social.home.requestSent');
  },
  get alreadyFriends() {
    return i18n.t('social.home.alreadyFriends');
  },
  get statusLoadFailed() {
    return i18n.t('social.home.statusLoadFailed');
  },
  get logout() {
    return i18n.t('social.home.logout');
  },
  get actionFailed() {
    return i18n.t('social.actionFailed');
  },
} as const;
