import { i18n } from '@/shared/i18n';
import type { CallHistoryEntry } from '@/shared/calls/api/callsApi';
import { recentCallsContent } from '@/shared/calls/content/recentCalls';
import { getContactDisplayName } from '@/shared/social/utils/publicProfile';

export type CallFilter = 'all' | 'missed' | 'talkTime';
export type TalkTimeRange = 7 | 15 | 30;

export const talkTimeRanges: TalkTimeRange[] = [7, 15, 30];

export function getCounterpartyName(entry: CallHistoryEntry): string {
  return getContactDisplayName(entry.counterparty, recentCallsContent.unknownCaller);
}

export function formatCallDate(createdAt: string): string {
  return new Intl.DateTimeFormat(i18n.locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(createdAt));
}

export function filterCallHistory(
  calls: CallHistoryEntry[],
  filter: CallFilter,
  searchText: string,
  range: TalkTimeRange,
  referenceTime: number,
): CallHistoryEntry[] {
  const query = searchText.trim().toLocaleLowerCase();
  const earliestCallTime = referenceTime - range * 24 * 60 * 60 * 1000;
  return calls.filter((entry) => {
    if (query && !getCounterpartyName(entry).toLocaleLowerCase().includes(query)) return false;
    if (filter === 'talkTime' && Date.parse(entry.createdAt) < earliestCallTime) return false;
    return true;
  });
}
