import * as SecureStore from 'expo-secure-store';

import { isJsonObject, parseJson, type JsonValue } from '@/shared/utils/json';

export const PROFILE_AVATARS = [
  { id: 'avatar-1', emoji: '👨🏻‍🦱', backgroundColor: '#FFE6F2' },
  { id: 'avatar-2', emoji: '👩🏽‍🦱', backgroundColor: '#E8E8FF' },
  { id: 'avatar-3', emoji: '🧔🏽', backgroundColor: '#E3F4EC' },
  { id: 'avatar-4', emoji: '👩🏻‍🦰', backgroundColor: '#FFF0D9' },
] as const;

export type AvatarId = (typeof PROFILE_AVATARS)[number]['id'];

export type ClientProfile = {
  username: string;
  gender: string | null;
  preferredLanguage: string | null;
  age: number | null;
  avatarId: AvatarId;
};

const PROFILE_STORAGE_KEY = 'hima.client.profile.v1';
export const CLIENT_PROFILE_USERNAME_MIN_LENGTH = 4;
export const CLIENT_PROFILE_USERNAME_MAX_LENGTH = 10;
const USERNAME_PATTERN = new RegExp(
  `^[A-Za-z0-9_]{${CLIENT_PROFILE_USERNAME_MIN_LENGTH},${CLIENT_PROFILE_USERNAME_MAX_LENGTH}}$`,
);

export function isValidUsername(value: string): boolean {
  return USERNAME_PATTERN.test(value);
}

export function createDefaultClientProfile(userId: string): ClientProfile {
  const suffix = userId.replace(/[^A-Za-z0-9]/g, '').slice(-6) || '0000';
  return {
    username: `user${suffix}`,
    gender: null,
    preferredLanguage: null,
    age: null,
    avatarId: PROFILE_AVATARS[0].id,
  };
}

function isAvatarId(value: JsonValue): value is AvatarId {
  return PROFILE_AVATARS.some((avatar) => avatar.id === value);
}

function readProfile(value: JsonValue): ClientProfile | null {
  if (!isJsonObject(value)) return null;

  const { username, gender, preferredLanguage, age, avatarId } = value;
  if (
    typeof username !== 'string' ||
    (gender !== null && typeof gender !== 'string') ||
    (preferredLanguage !== null && typeof preferredLanguage !== 'string') ||
    (age !== null && (typeof age !== 'number' || !Number.isFinite(age))) ||
    !isAvatarId(avatarId) ||
    !isValidUsername(username)
  ) {
    return null;
  }

  return { username, gender, preferredLanguage, age, avatarId };
}

function storageKey(userId: string): string {
  return `${PROFILE_STORAGE_KEY}.${userId}`;
}

export async function loadClientProfile(userId: string): Promise<ClientProfile> {
  const storedProfile = await SecureStore.getItemAsync(storageKey(userId));
  if (storedProfile === null) return createDefaultClientProfile(userId);

  let parsed: JsonValue;
  try {
    parsed = parseJson(storedProfile);
  } catch (error) {
    throw new Error('Saved profile data could not be read.', { cause: error });
  }

  const profile = readProfile(parsed);
  if (profile === null) throw new Error('Saved profile data is invalid.');
  return profile;
}

export async function saveClientProfile(
  userId: string,
  profile: ClientProfile,
): Promise<ClientProfile> {
  await SecureStore.setItemAsync(storageKey(userId), JSON.stringify(profile));
  return profile;
}
