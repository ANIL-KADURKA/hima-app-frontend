import { fetch as expoFetch } from 'expo/fetch';

import { AuthApiError, refreshAuthSession } from '@/auth/api/authApi';
import type { AuthSession } from '@/auth/types/session';
import { getApiBaseUrl } from '@/shared/api/config';
import { isJsonObject, parseJson, type JsonValue } from '@/shared/utils/json';

export type ApiRequestErrorCode =
  'configuration_missing' | 'network_error' | 'invalid_response' | 'request_failed';

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiRequestErrorCode,
    readonly details?: JsonValue,
  ) {
    super(code);
    this.name = 'ApiRequestError';
  }
}

export type AuthSessionUpdateHandler = (session: AuthSession | null) => void;

function getRequiredApiBaseUrl(): string {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) throw new ApiRequestError(0, 'configuration_missing');
  return baseUrl;
}

async function refreshSession(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<AuthSession> {
  const refreshedSession = await refreshAuthSession(session);
  onSessionUpdate(refreshedSession);
  if (!refreshedSession) throw new AuthApiError(401, 'invalid_session');
  return refreshedSession;
}

type AuthenticatedJsonRequest = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
} & ({ body?: JsonValue; form?: never } | { form: FormData; body?: never });

async function sendRequest(
  url: string,
  accessToken: string,
  request: AuthenticatedJsonRequest,
): Promise<Pick<Response, 'ok' | 'status' | 'json' | 'text'>> {
  try {
    const send = request.form ? expoFetch : fetch;
    return await send(url, {
      method: request.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...(request.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: request.form ?? (request.body !== undefined ? JSON.stringify(request.body) : undefined),
    });
  } catch {
    throw new ApiRequestError(0, 'network_error');
  }
}

export async function requestAuthenticatedJson(
  session: AuthSession,
  path: string,
  onSessionUpdate: AuthSessionUpdateHandler,
  request: AuthenticatedJsonRequest = {},
): Promise<JsonValue> {
  const url = `${getRequiredApiBaseUrl()}${path}`;
  let activeSession = session;

  if (activeSession.expires_at <= Date.now()) {
    activeSession = await refreshSession(activeSession, onSessionUpdate);
  }

  let response = await sendRequest(url, activeSession.access_token, request);
  if (response.status === 401) {
    activeSession = await refreshSession(activeSession, onSessionUpdate);
    response = await sendRequest(url, activeSession.access_token, request);
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const error = isJsonObject(payload) ? payload.error : null;
    const details = error !== undefined && isJsonObject(error) ? error.details : undefined;
    throw new ApiRequestError(response.status, 'request_failed', details);
  }
  if (response.status === 204) return null;

  try {
    const body = await response.text();
    return body.length > 0 ? parseJson(body) : null;
  } catch {
    throw new ApiRequestError(response.status, 'invalid_response');
  }
}

export function getAuthenticatedJson(
  session: AuthSession,
  path: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<JsonValue> {
  return requestAuthenticatedJson(session, path, onSessionUpdate);
}

export function isJsonRecord(value: JsonValue): value is Record<string, JsonValue> {
  return isJsonObject(value);
}
