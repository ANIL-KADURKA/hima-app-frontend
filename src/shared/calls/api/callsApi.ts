import type { AuthSession } from '@/auth/types/session';
import { readDirectoryUser, type DirectoryUser } from '@/shared/social/api/socialApi';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type CallHistoryCategory = 'all' | 'incoming' | 'missed';

export type CallHistoryEntry = {
  id: string;
  callType: string;
  callStatus: string;
  direction: 'incoming' | 'outgoing' | 'group';
  durationSeconds: number;
  createdAt: string;
  counterparty: DirectoryUser | null;
};

function readCallHistoryEntry(value: JsonValue): CallHistoryEntry | null {
  if (!isJsonRecord(value)) return null;
  const parsedCounterparty = readDirectoryUser(value.counterparty);
  if (value.counterparty !== null && !parsedCounterparty) return null;

  if (
    typeof value.id !== 'string' ||
    typeof value.call_type !== 'string' ||
    typeof value.call_status !== 'string' ||
    (value.direction !== 'incoming' &&
      value.direction !== 'outgoing' &&
      value.direction !== 'group') ||
    typeof value.duration_seconds !== 'number' ||
    !Number.isInteger(value.duration_seconds) ||
    value.duration_seconds < 0 ||
    typeof value.created_at !== 'string' ||
    Number.isNaN(Date.parse(value.created_at))
  ) {
    return null;
  }

  return {
    id: value.id,
    callType: value.call_type,
    callStatus: value.call_status,
    direction: value.direction,
    durationSeconds: value.duration_seconds,
    createdAt: value.created_at,
    counterparty: parsedCounterparty,
  };
}

export async function getCallHistory(
  session: AuthSession,
  category: CallHistoryCategory,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CallHistoryEntry[]> {
  const response = await getAuthenticatedJson(
    session,
    `/communications/calls/?category=${category}`,
    onSessionUpdate,
  );
  if (!Array.isArray(response)) throw new ApiRequestError(200, 'invalid_response');

  const entries = response.map(readCallHistoryEntry);
  if (entries.some((entry) => entry === null)) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return entries.filter((entry): entry is CallHistoryEntry => entry !== null);
}
