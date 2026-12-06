import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type CallSessionInfo = {
  id: string;
  callType: 'audio' | 'video';
  callStatus: string;
  callerId: string;
  receiverId: string | null;
  createdAt: string;
};

export type CallCredentials = {
  call: CallSessionInfo;
  provider: string;
  appId: string;
  token: string;
  channel: string;
  uid: string;
};

function readCallSession(value: JsonValue): CallSessionInfo | null {
  if (!isJsonRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    (value.call_type !== 'audio' && value.call_type !== 'video') ||
    typeof value.call_status !== 'string' ||
    typeof value.caller !== 'string' ||
    (typeof value.receiver !== 'string' && value.receiver !== null) ||
    typeof value.created_at !== 'string' ||
    Number.isNaN(Date.parse(value.created_at))
  ) {
    return null;
  }
  return {
    id: value.id,
    callType: value.call_type,
    callStatus: value.call_status,
    callerId: value.caller,
    receiverId: value.receiver,
    createdAt: value.created_at,
  };
}

function readCallCredentials(value: JsonValue): CallCredentials | null {
  if (!isJsonRecord(value)) return null;
  const call = readCallSession(value.call);
  if (
    call === null ||
    typeof value.provider !== 'string' ||
    typeof value.app_id !== 'string' ||
    typeof value.token !== 'string' ||
    typeof value.channel !== 'string' ||
    typeof value.uid !== 'string'
  ) {
    return null;
  }
  return {
    call,
    provider: value.provider,
    appId: value.app_id,
    token: value.token,
    channel: value.channel,
    uid: value.uid,
  };
}

export async function createCall(
  session: AuthSession,
  receiverId: string,
  callType: 'audio' | 'video',
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CallCredentials> {
  const response = await requestAuthenticatedJson(
    session,
    '/communications/calls/',
    onSessionUpdate,
    {
      method: 'POST',
      body: { receiver_id: receiverId, call_type: callType },
    },
  );
  const credentials = readCallCredentials(response);
  if (!credentials) throw new ApiRequestError(200, 'invalid_response');
  return credentials;
}

export async function joinCall(
  session: AuthSession,
  callId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CallCredentials> {
  const response = await requestAuthenticatedJson(
    session,
    `/communications/calls/${encodeURIComponent(callId)}/join/`,
    onSessionUpdate,
    { method: 'POST' },
  );
  const credentials = readCallCredentials(response);
  if (!credentials) throw new ApiRequestError(200, 'invalid_response');
  return credentials;
}

export async function getCallSession(
  session: AuthSession,
  callId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CallSessionInfo> {
  const response = await getAuthenticatedJson(
    session,
    `/communications/calls/${encodeURIComponent(callId)}/`,
    onSessionUpdate,
  );
  if (!isJsonRecord(response)) throw new ApiRequestError(200, 'invalid_response');
  const call = readCallSession(response.call);
  if (!call) throw new ApiRequestError(200, 'invalid_response');
  return call;
}

export async function rejectCall(
  session: AuthSession,
  callId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/communications/calls/${encodeURIComponent(callId)}/reject/`,
    onSessionUpdate,
    { method: 'POST' },
  );
}

export async function endCall(
  session: AuthSession,
  callId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/communications/calls/${encodeURIComponent(callId)}/end/`,
    onSessionUpdate,
    { method: 'POST' },
  );
}
