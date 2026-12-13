import type { AuthSession } from '@/auth/types/session';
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
  counterparty: {
    id: string;
    fullName: string | null;
    username: string | null;
  } | null;
};

function readCallHistoryEntry(value: JsonValue): CallHistoryEntry | null {
  if (!isJsonRecord(value)) return null;
  const counterparty = value.counterparty;

  let parsedCounterparty: CallHistoryEntry['counterparty'] = null;
  if (counterparty !== null) {
    if (!isJsonRecord(counterparty)) return null;
    if (
      typeof counterparty.id !== 'string' ||
      (typeof counterparty.full_name !== 'string' && counterparty.full_name !== null) ||
      (typeof counterparty.user_name !== 'string' && counterparty.user_name !== null)
    ) {
      return null;
    }
    parsedCounterparty = {
      id: counterparty.id,
      fullName: counterparty.full_name,
      username: counterparty.user_name,
    };
  }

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
