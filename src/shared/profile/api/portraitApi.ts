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

export type ProfileLanguage = {
  id: string;
  code: string;
  name: string;
  nativeName: string | null;
};

export type ProfilePortrait = {
  username: string | null;
  fullName: string | null;
  displayName: string | null;
  email: string | null;
  phoneNumber: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  bio: string | null;
  preferredLanguage: ProfileLanguage | null;
  spokenLanguages: ProfileLanguage[];
  availableLanguages: ProfileLanguage[];
  mode: PortraitMode;
  photoUrl: string | null;
  avatar: ProfileAvatarConfig | null;
  catalog: AvatarCatalog;
};

export type ProfilePortraitUpdate = {
  user_name?: string;
  full_name?: string;
  display_name?: string;
  phone_number?: string;
  date_of_birth?: string | null;
  bio?: string;
  preferred_language_id?: string;
  spoken_language_ids?: string[];
  portrait_mode?: PortraitMode;
  avatar_config?: AvatarParts | JonnaAvatarParts;
  remove_photo?: boolean;
};

function readLanguage(value: JsonValue): ProfileLanguage | null {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.code !== 'string' ||
    typeof value.name !== 'string' ||
    (typeof value.native_name !== 'string' && value.native_name !== null)
  ) {
    return null;
  }
  return {
    id: value.id,
    code: value.code,
    name: value.name,
    nativeName: value.native_name,
  };
}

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
    fullName: typeof value.full_name === 'string' ? value.full_name : null,
    displayName: typeof value.display_name === 'string' ? value.display_name : null,
    email: typeof value.email === 'string' ? value.email : null,
    phoneNumber: typeof value.phone_number === 'string' ? value.phone_number : null,
    gender: typeof value.gender === 'string' ? value.gender : null,
    dateOfBirth: typeof value.date_of_birth === 'string' ? value.date_of_birth : null,
    bio: typeof value.bio === 'string' ? value.bio : null,
    preferredLanguage: readLanguage(value.preferred_language),
    spokenLanguages: Array.isArray(value.spoken_languages)
      ? value.spoken_languages
          .map((language) => readLanguage(language))
          .filter((language): language is ProfileLanguage => language !== null)
      : [],
    availableLanguages: Array.isArray(value.available_languages)
      ? value.available_languages
          .map((language) => readLanguage(language))
          .filter((language): language is ProfileLanguage => language !== null)
      : [],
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
