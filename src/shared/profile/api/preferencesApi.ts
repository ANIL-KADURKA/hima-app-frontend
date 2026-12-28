import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type UserPreferences = {
  notificationEnabled: boolean;
  soundEnabled: boolean;
  dndEnabled: boolean;
  audioCallsEnabled: boolean | null;
  videoCallsEnabled: boolean | null;
  dndUntil: string | null;
};

function readUserPreferences(value: JsonValue): UserPreferences {
  if (
    !isJsonRecord(value) ||
    typeof value.notification_enabled !== 'boolean' ||
    typeof value.sound_enabled !== 'boolean' ||
    typeof value.dnd_enabled !== 'boolean' ||
    (typeof value.dnd_until !== 'string' && value.dnd_until !== null)
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return {
    notificationEnabled: value.notification_enabled,
    soundEnabled: value.sound_enabled,
    dndEnabled: value.dnd_enabled,
    audioCallsEnabled:
      typeof value.audio_calls_enabled === 'boolean' ? value.audio_calls_enabled : null,
    videoCallsEnabled:
      typeof value.video_calls_enabled === 'boolean' ? value.video_calls_enabled : null,
    dndUntil: value.dnd_until,
  };
}

export async function getUserPreferences(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<UserPreferences> {
  const response = await getAuthenticatedJson(session, '/users/me/preferences/', onSessionUpdate);
  return readUserPreferences(response);
}

export async function updateDoNotDisturb(
  session: AuthSession,
  enabled: boolean,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<UserPreferences> {
  const response = await requestAuthenticatedJson(
    session,
    '/users/me/preferences/',
    onSessionUpdate,
    { method: 'PATCH', body: { dnd_enabled: enabled } },
  );
  return readUserPreferences(response);
}

export async function updateCallAvailability(
  session: AuthSession,
  availability: { type: 'audio' | 'video'; enabled: boolean },
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<UserPreferences> {
  const field = availability.type === 'audio' ? 'audio_calls_enabled' : 'video_calls_enabled';
  const response = await requestAuthenticatedJson(
    session,
    '/users/me/preferences/',
    onSessionUpdate,
    { method: 'PATCH', body: { [field]: availability.enabled } },
  );
  return readUserPreferences(response);
}
