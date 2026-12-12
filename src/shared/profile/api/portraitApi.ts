import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import {
  readAvatarConfig,
  type AvatarCatalog,
  type AvatarParts,
  type ProfileAvatarConfig,
} from '@/shared/profile/avatar';
import type { JonnaAvatarParts } from '@/shared/profile/jonnaAvatar';
import type { JsonValue } from '@/shared/utils/json';

const profilePath = '/users/me/portrait/';

export type PortraitMode = 'photo' | 'avatar' | 'default';

export type ProfilePortrait = {
  username: string | null;
  mode: PortraitMode;
  photoUrl: string | null;
  avatar: ProfileAvatarConfig | null;
  catalog: AvatarCatalog;
};

export type ProfilePortraitUpdate = {
  user_name?: string;
  portrait_mode: PortraitMode;
  avatar_config?: AvatarParts | JonnaAvatarParts;
  remove_photo?: boolean;
};

function readPortrait(value: JsonValue): ProfilePortrait {
  if (
    !isJsonRecord(value) ||
    (value.portrait_mode !== 'photo' &&
      value.portrait_mode !== 'avatar' &&
      value.portrait_mode !== 'default') ||
    (value.avatar_catalog !== 'client' && value.avatar_catalog !== 'creator')
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return {
    username: typeof value.user_name === 'string' ? value.user_name : null,
    mode: value.portrait_mode,
    photoUrl: typeof value.photo_url === 'string' ? value.photo_url : null,
    avatar: readAvatarConfig(value.avatar_config),
    catalog: value.avatar_catalog,
  };
}

export async function getProfilePortrait(session: AuthSession, onUpdate: AuthSessionUpdateHandler) {
  return readPortrait(await getAuthenticatedJson(session, profilePath, onUpdate));
}

export async function saveProfilePortrait(
  session: AuthSession,
  update: ProfilePortraitUpdate,
  photoUri: string | null,
  onUpdate: AuthSessionUpdateHandler,
) {
  if (!photoUri) {
    return readPortrait(
      await requestAuthenticatedJson(session, profilePath, onUpdate, {
        method: 'PATCH',
        body: update,
      }),
    );
  }

  const form = new FormData();
  for (const [key, value] of Object.entries(update)) {
    form.append(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  if (Platform.OS === 'web') {
    const photo = await fetch(photoUri);
    form.append('photo', await photo.blob(), 'profile.jpg');
  } else {
    form.append('photo', new File(photoUri));
  }
  return readPortrait(
    await requestAuthenticatedJson(session, profilePath, onUpdate, {
      method: 'PATCH',
      form,
    }),
  );
}
