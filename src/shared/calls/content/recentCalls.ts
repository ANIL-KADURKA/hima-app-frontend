import { i18n } from '@/shared/i18n';

export const recentCallsContent = {
  title: i18n.t('calls.title'),
  subtitle: i18n.t('calls.subtitle'),
  all: i18n.t('calls.filter.all'),
  missed: i18n.t('calls.filter.missed'),
  talkTime: i18n.t('calls.filter.talkTime'),
  alphabetical: i18n.t('calls.filter.alphabetical'),
  search: i18n.t('calls.search'),
  chooseRange: i18n.t('calls.range.title'),
  dismiss: i18n.t('calls.range.dismiss'),
  lastDays: (days: number) => i18n.t('calls.range.lastDays', { days }),
  durationSeconds: (seconds: number) => i18n.t('calls.durationSeconds', { seconds }),
  audio: i18n.t('calls.audio'),
  video: i18n.t('calls.video'),
  chat: i18n.t('calls.chat'),
  direction: {
    incoming: i18n.t('calls.direction.incoming'),
    outgoing: i18n.t('calls.direction.outgoing'),
    group: i18n.t('calls.direction.group'),
  },
  empty: i18n.t('calls.empty'),
  noResults: i18n.t('calls.noResults'),
  unknownCaller: i18n.t('calls.unknownCaller'),
  loadFailed: i18n.t('calls.loadFailed'),
  retry: i18n.t('calls.retry'),
} as const;
