import type { DefaultPortraitVariant } from '@/shared/profile/components/KanyaDefaultPortrait';
import { readAvatarConfig, type ProfileAvatarConfig } from '@/shared/profile/avatar';
import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type DirectoryUser = {
  id: string;
  fullName: string | null;
  username: string | null;
  displayName?: string | null;
  isDeleted?: boolean;
  photoUrl?: string | null;
  avatar?: ProfileAvatarConfig | null;
  defaultPortrait?: DefaultPortraitVariant;
};

export type PublicUserProfile = DirectoryUser & {
  displayName: string | null;
  photoUrl: string | null;
  bio: string | null;
  languages: string[];
  interests: string[];
};

export type InterestCategory = {
  id: string;
  code: string;
  name: string;
  displayOrder: number;
};

export type FriendRequest = {
  id: string;
  sender: DirectoryUser;
  receiver: DirectoryUser;
  status: 'pending' | 'accepted' | 'rejected';
};

export type DirectoryRole = 'clients' | 'creators';

function readStringArray(value: JsonValue): string[] | null {
  if (!Array.isArray(value)) return null;
  const strings = value.filter((item): item is string => typeof item === 'string');
  return strings.length === value.length ? strings : null;
}

export function readDirectoryUser(value: JsonValue): DirectoryUser | null {
  if (!isJsonRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    (typeof value.full_name !== 'string' && value.full_name !== null) ||
    (typeof value.user_name !== 'string' && value.user_name !== null)
  ) {
    return null;
  }
  return {
    id: value.id,
    fullName: value.full_name,
    username: value.user_name,
    isDeleted: value.is_deleted === true,
    displayName: typeof value.display_name === 'string' ? value.display_name : null,
    photoUrl:
      typeof value.profile_photo_url === 'string'
        ? value.profile_photo_url
        : value.profile_photo_url === null
          ? null
          : undefined,
    avatar: value.avatar_config === undefined ? undefined : readAvatarConfig(value.avatar_config),
    defaultPortrait:
      value.default_portrait === 'female' ||
      value.default_portrait === 'male' ||
      value.default_portrait === 'neutral'
        ? value.default_portrait
        : undefined,
  };
}

function readDirectoryUsers(value: JsonValue): DirectoryUser[] {
  if (!Array.isArray(value)) throw new ApiRequestError(200, 'invalid_response');
  const users = value.map(readDirectoryUser);
  if (users.some((user) => user === null)) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return users.filter((user): user is DirectoryUser => user !== null);
}

function readPublicUserProfile(value: JsonValue): PublicUserProfile | null {
  if (!isJsonRecord(value)) return null;
  const user = readDirectoryUser(value);
  const languages = readStringArray(value.languages);
  const interests = readStringArray(value.interests);
  if (
    user === null ||
    (typeof value.display_name !== 'string' && value.display_name !== null) ||
    (typeof value.profile_photo_url !== 'string' && value.profile_photo_url !== null) ||
    (typeof value.bio !== 'string' && value.bio !== null) ||
    languages === null ||
    interests === null
  ) {
    return null;
  }
  return {
    ...user,
    displayName: value.display_name,
    photoUrl: value.profile_photo_url,
    bio: value.bio,
    languages,
    interests,
  };
}

export function readInterestCategory(value: JsonValue): InterestCategory | null {
  if (!isJsonRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.code !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.display_order !== 'number' ||
    !Number.isInteger(value.display_order)
  ) {
    return null;
  }
  return {
    id: value.id,
    code: value.code,
    name: value.name,
    displayOrder: value.display_order,
  };
}

function readFriendRequest(value: JsonValue): FriendRequest | null {
  if (!isJsonRecord(value)) return null;
  const sender = readDirectoryUser(value.sender);
  const receiver = readDirectoryUser(value.receiver);
  if (
    typeof value.id !== 'string' ||
    sender === null ||
    receiver === null ||
    (value.status !== 'pending' && value.status !== 'accepted' && value.status !== 'rejected')
  ) {
    return null;
  }
  return { id: value.id, sender, receiver, status: value.status };
}

function readFriendRequests(value: JsonValue): FriendRequest[] {
  if (!Array.isArray(value)) throw new ApiRequestError(200, 'invalid_response');
  const requests = value.map(readFriendRequest);
  if (requests.some((request) => request === null)) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return requests.filter((request): request is FriendRequest => request !== null);
}

async function getUsers(
  session: AuthSession,
  path: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<DirectoryUser[]> {
  return readDirectoryUsers(await getAuthenticatedJson(session, path, onSessionUpdate));
}

export async function getInterestCategories(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<InterestCategory[]> {
  const response = await getAuthenticatedJson(
    session,
    '/users/interest-categories/',
    onSessionUpdate,
  );
  return readInterestCategoryList(response);
}

function readInterestCategoryList(value: JsonValue): InterestCategory[] {
  if (!Array.isArray(value)) throw new ApiRequestError(200, 'invalid_response');
  const categories = value.map(readInterestCategory);
  if (categories.some((category) => category === null)) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return categories.filter((category): category is InterestCategory => category !== null);
}

function readSelectedInterestCategories(value: JsonValue): InterestCategory[] {
  if (!isJsonRecord(value)) throw new ApiRequestError(200, 'invalid_response');
  return readInterestCategoryList(value.categories);
}

export async function getInterestCategory(
  session: AuthSession,
  categoryId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<InterestCategory> {
  const category = readInterestCategory(
    await getAuthenticatedJson(
      session,
      `/users/interest-categories/${categoryId}/`,
      onSessionUpdate,
    ),
  );
  if (category === null) throw new ApiRequestError(200, 'invalid_response');
  return category;
}

export async function getMyInterestCategories(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<InterestCategory[]> {
  return readSelectedInterestCategories(
    await getAuthenticatedJson(session, '/users/me/interest-categories/', onSessionUpdate),
  );
}

export async function replaceMyInterestCategories(
  session: AuthSession,
  categoryIds: string[],
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<InterestCategory[]> {
  return readSelectedInterestCategories(
    await requestAuthenticatedJson(session, '/users/me/interest-categories/', onSessionUpdate, {
      method: 'PUT',
      body: { category_ids: categoryIds },
    }),
  );
}

export function getDirectoryUsers(
  session: AuthSession,
  role: DirectoryRole,
  onSessionUpdate: AuthSessionUpdateHandler,
  options: { category?: string; sortNew?: boolean } = {},
): Promise<DirectoryUser[]> {
  const search = new URLSearchParams();
  if (options.category) search.set('category', options.category);
  if (options.sortNew) search.set('sort', 'new');
  const queryString = search.toString();
  const query = queryString ? `?${queryString}` : '';
  return getUsers(session, `/users/${role}/${query}`, onSessionUpdate);
}

export function getFriends(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<DirectoryUser[]> {
  return getUsers(session, '/users/friends/', onSessionUpdate);
}

export function getFollowing(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<DirectoryUser[]> {
  return getUsers(session, '/users/me/following/', onSessionUpdate);
}

export async function getPublicUserProfile(
  session: AuthSession,
  userId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<PublicUserProfile> {
  const response = await getAuthenticatedJson(
    session,
    `/users/${encodeURIComponent(userId)}/profile/`,
    onSessionUpdate,
  );
  const profile = readPublicUserProfile(response);
  if (!profile) throw new ApiRequestError(200, 'invalid_response');
  return profile;
}

export async function getRecentCreators(
  session: AuthSession,
  update: AuthSessionUpdateHandler,
): Promise<(DirectoryUser & { joinedAt: string })[]> {
  const response = await getAuthenticatedJson(session, '/users/creators/recent/', update);
  if (!Array.isArray(response)) throw new ApiRequestError(200, 'invalid_response');
  return response.map((value) => {
    const user = readDirectoryUser(value);
    if (
      !user ||
      !isJsonRecord(value) ||
      typeof value.joined_at !== 'string' ||
      !Number.isFinite(Date.parse(value.joined_at))
    ) {
      throw new ApiRequestError(200, 'invalid_response');
    }
    return { ...user, joinedAt: value.joined_at };
  });
}

export async function getFriendRequests(
  session: AuthSession,
  direction: 'incoming' | 'outgoing',
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<FriendRequest[]> {
  const response = await getAuthenticatedJson(
    session,
    `/users/friend-requests/?direction=${direction}&status=pending`,
    onSessionUpdate,
  );
  return readFriendRequests(response);
}

export async function followUser(
  session: AuthSession,
  userId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/users/${encodeURIComponent(userId)}/follow/`,
    onSessionUpdate,
    { method: 'POST' },
  );
}

export async function unfollowUser(
  session: AuthSession,
  userId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/users/${encodeURIComponent(userId)}/follow/`,
    onSessionUpdate,
    { method: 'DELETE' },
  );
}

export async function sendFriendRequest(
  session: AuthSession,
  userId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<FriendRequest> {
  const response = await requestAuthenticatedJson(
    session,
    '/users/friend-requests/',
    onSessionUpdate,
    { method: 'POST', body: { receiver_id: userId } },
  );
  const request = readFriendRequest(response);
  if (!request) throw new ApiRequestError(200, 'invalid_response');
  return request;
}

export async function respondToFriendRequest(
  session: AuthSession,
  requestId: string,
  action: 'accept' | 'reject',
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<FriendRequest> {
  const response = await requestAuthenticatedJson(
    session,
    `/users/friend-requests/${encodeURIComponent(requestId)}/${action}/`,
    onSessionUpdate,
    { method: 'POST' },
  );
  const request = readFriendRequest(response);
  if (!request) throw new ApiRequestError(200, 'invalid_response');
  return request;
}

export async function cancelFriendRequest(
  session: AuthSession,
  requestId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/users/friend-requests/${encodeURIComponent(requestId)}/cancel/`,
    onSessionUpdate,
    { method: 'DELETE' },
  );
}
