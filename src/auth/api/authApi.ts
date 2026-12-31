import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { AUTH_STORAGE_KEYS } from '@/auth/constants/storage';
import { AUTH_API_PATHS } from '@/auth/constants/auth';
import type { ApiErrorCode, ProviderSignInRequest, RefreshRequest } from '@/auth/types/api';
import type { AuthSession, AuthenticatedUser, TokenResponse } from '@/auth/types/session';
import { isJsonObject, parseJson, type JsonValue } from '@/shared/utils/json';
import { getApiBaseUrl as getConfiguredApiBaseUrl } from '@/shared/api/config';
import { i18n } from '@/shared/i18n';
import type { TranslationKey } from '@/shared/i18n';
import { setSupportToken } from '@/shared/support/supportSession';
import { logAuthDebug, logAuthWarning } from '@/auth/utils/authDebug';

const API_ERROR_MESSAGES: Readonly<Record<ApiErrorCode, TranslationKey>> = {
  configuration_missing: 'auth.api.configurationMissing',
  invalid_response: 'auth.api.invalidResponse',
  invalid_session: 'auth.session.invalid',
  request_failed: 'auth.api.requestFailed',
  secure_storage_failed: 'auth.api.secureStorageFailed',
};

export class AuthApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    readonly supportAvailable = false,
  ) {
    super(i18n.t(API_ERROR_MESSAGES[code]));
    this.name = 'AuthApiError';
  }
}

function getApiBaseUrl(): string {
  const baseUrl = getConfiguredApiBaseUrl();
  if (!baseUrl) throw new AuthApiError(0, 'configuration_missing');
  return baseUrl;
}

function readAuthenticatedUser(value: JsonValue): AuthenticatedUser | null {
  if (!isJsonObject(value)) return null;

  const { id, full_name, email, phone_number } = value;
  if (
    typeof id !== 'string' ||
    (typeof full_name !== 'string' && full_name !== null) ||
    (typeof email !== 'string' && email !== null) ||
    (typeof phone_number !== 'string' && phone_number !== null)
  ) {
    return null;
  }

  return { id, full_name, email, phone_number };
}

function readTokenResponse(value: JsonValue): TokenResponse | null {
  if (!isJsonObject(value)) return null;

  const { token_type, access_token, refresh_token, expires_in, session_id, user } = value;
  const authenticatedUser = readAuthenticatedUser(user);
  if (
    typeof token_type !== 'string' ||
    typeof access_token !== 'string' ||
    typeof refresh_token !== 'string' ||
    typeof expires_in !== 'number' ||
    !Number.isFinite(expires_in) ||
    expires_in <= 0 ||
    typeof session_id !== 'string' ||
    authenticatedUser === null
  ) {
    return null;
  }

  return {
    token_type,
    access_token,
    refresh_token,
    expires_in,
    session_id,
    user: authenticatedUser,
  };
}

async function postJson<T>(
  path: string,
  request: ProviderSignInRequest | RefreshRequest,
  readResponse: (value: JsonValue) => T | null,
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const startedAt = Date.now();
  logAuthDebug('api.request_started', { method: 'POST', url });
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  } catch (error) {
    logAuthWarning('api.network_error', error);
    throw error;
  }
  logAuthDebug('api.response_received', {
    method: 'POST',
    path,
    status: response.status,
    durationMs: Date.now() - startedAt,
  });
  if (!response.ok) {
    if (response.status === 403 && path !== AUTH_API_PATHS.refresh) {
      const payload = await response
        .text()
        .then(parseJson)
        .catch(() => null);
      if (isJsonObject(payload) && isJsonObject(payload.error)) {
        const { code, details } = payload.error;
        if (
          code === 'account_suspended' &&
          isJsonObject(details) &&
          typeof details.support_token === 'string'
        ) {
          setSupportToken(details.support_token);
          throw new AuthApiError(response.status, 'request_failed', true);
        }
      }
    }
    throw new AuthApiError(response.status, 'request_failed');
  }

  try {
    const body = parseJson(await response.text());
    const result = readResponse(body);
    if (result === null) throw new AuthApiError(response.status, 'invalid_response');
    logAuthDebug('api.response_validated', { path, status: response.status });
    return result;
  } catch (error) {
    if (error instanceof AuthApiError && error.code === 'invalid_response') {
      logAuthWarning('api.invalid_response', error);
    }
    if (error instanceof AuthApiError) throw error;
    logAuthWarning('api.response_parse_failed', error);
    throw new AuthApiError(response.status, 'invalid_response');
  }
}

function toSession(response: TokenResponse): AuthSession {
  return { ...response, expires_at: Date.now() + response.expires_in * 1000 };
}

async function getDeviceId(): Promise<string> {
  const existingId = await runSecureStoreOperation(() =>
    SecureStore.getItemAsync(AUTH_STORAGE_KEYS.deviceId),
  );
  if (existingId !== null) return existingId;

  const deviceId = Crypto.randomUUID();
  await runSecureStoreOperation(() =>
    SecureStore.setItemAsync(AUTH_STORAGE_KEYS.deviceId, deviceId),
  );
  return deviceId;
}

export async function signInWithFirebaseToken(
  idToken: string,
  referralCode?: string,
): Promise<AuthSession> {
  const request: ProviderSignInRequest = {
    id_token: idToken,
    device_id: await getDeviceId(),
    device_name: i18n.t('auth.deviceName', { platform: Platform.OS }),
    platform: Platform.OS,
    ...(Constants.expoConfig?.version ? { app_version: Constants.expoConfig.version } : {}),
    ...(referralCode ? { referral_code: referralCode } : {}),
  };
  setSupportToken(null);
  const response = await postJson(AUTH_API_PATHS.firebaseSignIn, request, readTokenResponse);
  return toSession(response);
}

export async function signInWithGoogleToken(
  idToken: string,
  referralCode?: string,
): Promise<AuthSession> {
  const request: ProviderSignInRequest = {
    id_token: idToken,
    device_id: await getDeviceId(),
    device_name: i18n.t('auth.deviceName', { platform: Platform.OS }),
    platform: Platform.OS,
    ...(referralCode ? { referral_code: referralCode } : {}),
    ...(Constants.expoConfig?.version ? { app_version: Constants.expoConfig.version } : {}),
  };
  setSupportToken(null);
  const response = await postJson(AUTH_API_PATHS.googleSignIn, request, readTokenResponse);
  return toSession(response);
}

async function requestSessionRefresh(refreshToken: string): Promise<AuthSession> {
  const request: RefreshRequest = { refresh_token: refreshToken };
  const response = await postJson(AUTH_API_PATHS.refresh, request, readTokenResponse);
  return toSession(response);
}

const refreshBySessionId = new Map<string, Promise<AuthSession | null>>();
let sessionWriteQueue: Promise<unknown> = Promise.resolve();

function writeSession<T>(operation: () => Promise<T>): Promise<T> {
  const result = sessionWriteQueue.then(operation);
  sessionWriteQueue = result.catch(() => undefined);
  return result;
}

async function readStoredSession(): Promise<AuthSession | null> {
  const stored = await runSecureStoreOperation(() =>
    SecureStore.getItemAsync(AUTH_STORAGE_KEYS.session),
  );
  if (stored === null) return null;

  try {
    const session = readAuthSession(parseJson(stored));
    if (session) return session;
  } catch {
    // Invalid JSON is handled the same way as an invalid stored session.
  }
  throw new AuthApiError(0, 'invalid_session');
}

async function readActiveSession(sessionId: string): Promise<AuthSession> {
  const active = await readStoredSession();
  if (!active || active.session_id !== sessionId) {
    throw new AuthApiError(401, 'invalid_session');
  }
  return active;
}

async function rotateSession(session: AuthSession): Promise<AuthSession | null> {
  const active = await readActiveSession(session.session_id);
  // A later response can request a refresh after another request has already rotated the token.
  if (active.refresh_token !== session.refresh_token && active.expires_at > Date.now()) {
    return active;
  }

  let refreshed: AuthSession | null;
  try {
    refreshed = await requestSessionRefresh(active.refresh_token);
  } catch (error) {
    if (!(error instanceof AuthApiError) || (error.status !== 401 && error.status !== 403)) {
      throw error;
    }
    refreshed = null;
  }

  return writeSession(async () => {
    // A sign-out or a new sign-in may have changed storage while the request was in flight.
    const current = await readActiveSession(active.session_id);
    if (current.refresh_token !== active.refresh_token) return current;
    await persistSession(refreshed);
    return refreshed;
  });
}

export function refreshAuthSession(session: AuthSession): Promise<AuthSession | null> {
  const pending = refreshBySessionId.get(session.session_id);
  if (pending) return pending;

  const refresh = rotateSession(session).finally(() =>
    refreshBySessionId.delete(session.session_id),
  );
  refreshBySessionId.set(session.session_id, refresh);
  return refresh;
}

export async function restoreAuthSession(): Promise<AuthSession | null> {
  const session = await writeSession(async () => {
    try {
      return await readStoredSession();
    } catch (error) {
      if (!(error instanceof AuthApiError) || error.code !== 'invalid_session') throw error;
      await persistSession(null);
      return null;
    }
  });

  if (!session || session.expires_at > Date.now()) return session;
  return refreshAuthSession(session);
}

function readAuthSession(value: JsonValue): AuthSession | null {
  if (!isJsonObject(value)) return null;

  const { expires_at } = value;
  const tokenResponse = readTokenResponse(value);
  if (typeof expires_at !== 'number' || !Number.isFinite(expires_at) || tokenResponse === null) {
    return null;
  }

  return { ...tokenResponse, expires_at };
}

function persistSession(session: AuthSession | null): Promise<void> {
  return runSecureStoreOperation(() =>
    session
      ? SecureStore.setItemAsync(AUTH_STORAGE_KEYS.session, JSON.stringify(session))
      : SecureStore.deleteItemAsync(AUTH_STORAGE_KEYS.session),
  );
}

export function saveAuthSession(session: AuthSession): Promise<void> {
  return writeSession(() => persistSession(session));
}

export function clearAuthSession(): Promise<void> {
  return writeSession(() => persistSession(null));
}

export async function logoutAuthSession(session: AuthSession): Promise<void> {
  const url = `${getApiBaseUrl()}${AUTH_API_PATHS.logout}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
  });
  if (!response.ok) throw new AuthApiError(response.status, 'request_failed');
}

async function runSecureStoreOperation<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch {
    throw new AuthApiError(0, 'secure_storage_failed');
  }
}
