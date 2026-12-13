import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type CurrentUser = {
  id: string;
  fullName: string | null;
  username: string | null;
  roleCodes: string[];
  gender: string | null;
  onboardingComplete: boolean;
};

function readCurrentUser(value: JsonValue): CurrentUser | null {
  if (!isJsonRecord(value)) return null;
  const roleCodes = Array.isArray(value.role_codes)
    ? value.role_codes.filter((roleCode): roleCode is string => typeof roleCode === 'string')
    : [];
  if (
    typeof value.id !== 'string' ||
    (typeof value.full_name !== 'string' && value.full_name !== null) ||
    (typeof value.user_name !== 'string' && value.user_name !== null) ||
    (typeof value.gender !== 'string' && value.gender !== null) ||
    typeof value.onboarding_complete !== 'boolean' ||
    !Array.isArray(value.role_codes) ||
    roleCodes.length !== value.role_codes.length
  ) {
    return null;
  }
  return {
    id: value.id,
    fullName: value.full_name,
    username: value.user_name,
    roleCodes,
    gender: value.gender,
    onboardingComplete: value.onboarding_complete,
  };
}

export async function getCurrentUser(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CurrentUser> {
  const response = await getAuthenticatedJson(session, '/users/me/', onSessionUpdate);
  if (!isJsonRecord(response)) throw new ApiRequestError(200, 'invalid_response');

  const user = readCurrentUser(response);
  if (!user) throw new ApiRequestError(200, 'invalid_response');
  return user;
}

export async function completeUserOnboarding(
  session: AuthSession,
  gender: 'male' | 'female',
  role: 'CLIENT' | 'CREATOR',
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<CurrentUser> {
  const response = await requestAuthenticatedJson(
    session,
    '/users/me/onboarding/',
    onSessionUpdate,
    { method: 'POST', body: { gender, role } },
  );
  if (!isJsonRecord(response)) throw new ApiRequestError(200, 'invalid_response');

  const user = readCurrentUser(response);
  if (!user) throw new ApiRequestError(200, 'invalid_response');
  return user;
}
