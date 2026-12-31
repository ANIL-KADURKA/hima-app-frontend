import { i18n } from '@/shared/i18n';

export const recentCallsContent = {
  get title() {
    return i18n.t('calls.title');
  },
  get subtitle() {
    return i18n.t('calls.subtitle');
  },
  get all() {
    return i18n.t('calls.filter.all');
  },
  get missed() {
    return i18n.t('calls.filter.missed');
  },
  get talkTime() {
    return i18n.t('calls.filter.talkTime');
  },
  get alphabetical() {
    return i18n.t('calls.filter.alphabetical');
  },
  get search() {
    return i18n.t('calls.search');
  },
  get chooseRange() {
    return i18n.t('calls.range.title');
  },
  get dismiss() {
    return i18n.t('calls.range.dismiss');
  },
  lastDays: (days: number) => i18n.t('calls.range.lastDays', { days }),
  durationSeconds: (seconds: number) => i18n.t('calls.durationSeconds', { seconds }),
  get audio() {
    return i18n.t('calls.audio');
  },
  get video() {
    return i18n.t('calls.video');
  },
  get chat() {
    return i18n.t('calls.chat');
  },
  direction: {
    get incoming() {
      return i18n.t('calls.direction.incoming');
    },
    get outgoing() {
      return i18n.t('calls.direction.outgoing');
    },
    get group() {
      return i18n.t('calls.direction.group');
    },
  },
  get empty() {
    return i18n.t('calls.empty');
  },
  get noResults() {
    return i18n.t('calls.noResults');
  },
  get unknownCaller() {
    return i18n.t('calls.unknownCaller');
  },
  get loadFailed() {
    return i18n.t('calls.loadFailed');
  },
  get retry() {
    return i18n.t('calls.retry');
  },
} as const;
