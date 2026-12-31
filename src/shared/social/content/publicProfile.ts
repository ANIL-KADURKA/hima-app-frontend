import { i18n } from '@/shared/i18n';

export const publicProfileContent = {
  get languages() {
    return i18n.t('publicProfile.languages');
  },
  get interests() {
    return i18n.t('publicProfile.interests');
  },
  get about() {
    return i18n.t('publicProfile.about');
  },
  get noLanguages() {
    return i18n.t('publicProfile.noLanguages');
  },
  get noInterests() {
    return i18n.t('publicProfile.noInterests');
  },
  get noBio() {
    return i18n.t('publicProfile.noBio');
  },
  get notes() {
    return i18n.t('publicProfile.notes');
  },
  get private() {
    return i18n.t('publicProfile.private');
  },
  get notesHint() {
    return i18n.t('publicProfile.notesHint');
  },
  get notePrompt() {
    return i18n.t('publicProfile.notePrompt');
  },
  get addNote() {
    return i18n.t('publicProfile.addNote');
  },
  get editNote() {
    return i18n.t('publicProfile.editNote');
  },
  get saveNote() {
    return i18n.t('publicProfile.saveNote');
  },
  get cancel() {
    return i18n.t('publicProfile.cancel');
  },
  get notePlaceholder() {
    return i18n.t('publicProfile.notePlaceholder');
  },
  get noteSaveFailed() {
    return i18n.t('publicProfile.noteSaveFailed');
  },
  get noteLoadFailed() {
    return i18n.t('publicProfile.noteLoadFailed');
  },
  get notifyTitle() {
    return i18n.t('publicProfile.notifyTitle');
  },
  get notifyDescription() {
    return i18n.t('publicProfile.notifyDescription');
  },
  get enableNotifications() {
    return i18n.t('publicProfile.enableNotifications');
  },
  get report() {
    return i18n.t('publicProfile.report');
  },
  get block() {
    return i18n.t('publicProfile.block');
  },
  get blockDescription() {
    return i18n.t('publicProfile.blockDescription');
  },
  get requestSent() {
    return i18n.t('publicProfile.requestSent');
  },
  get sendRequest() {
    return i18n.t('publicProfile.sendRequest');
  },
  get cancelRequest() {
    return i18n.t('publicProfile.cancelRequest');
  },
  get acceptRequest() {
    return i18n.t('publicProfile.acceptRequest');
  },
  get startChat() {
    return i18n.t('publicProfile.startChat');
  },
  get loadFailed() {
    return i18n.t('publicProfile.loadFailed');
  },
  get statusLoadFailed() {
    return i18n.t('publicProfile.statusLoadFailed');
  },
  get retry() {
    return i18n.t('publicProfile.retry');
  },
  get unavailableTitle() {
    return i18n.t('publicProfile.unavailableTitle');
  },
  get unavailable() {
    return i18n.t('publicProfile.unavailable');
  },
  get followFailed() {
    return i18n.t('publicProfile.followFailed');
  },
  get requestFailed() {
    return i18n.t('publicProfile.requestFailed');
  },
  get back() {
    return i18n.t('publicProfile.back');
  },
  get follow() {
    return i18n.t('publicProfile.follow');
  },
  get unfollow() {
    return i18n.t('publicProfile.unfollow');
  },
} as const;
