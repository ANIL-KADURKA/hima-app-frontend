import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import { readDirectoryUser, type DirectoryUser } from '@/shared/social/api/socialApi';
import type { JsonValue } from '@/shared/utils/json';

export type BlockScope = 'both' | 'calls' | 'messages';
export type BlockChange =
  { scope: BlockScope; deleteChat: boolean } | { scope: null; deleteChat?: false };

function readBlock(value: JsonValue): { scope: BlockScope | null } {
  if (
    !isJsonRecord(value) ||
    (value.scope !== 'both' &&
      value.scope !== 'calls' &&
      value.scope !== 'messages' &&
      value.scope !== null)
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return { scope: value.scope };
}

export type BlockedContact = { user: DirectoryUser; scope: BlockScope; blockedAt: string };

export async function getContactBlockList(
  session: AuthSession,
  updateSession: AuthSessionUpdateHandler,
): Promise<BlockedContact[]> {
  const response = await getAuthenticatedJson(session, '/communications/blocks/', updateSession);
  if (!Array.isArray(response)) throw new ApiRequestError(200, 'invalid_response');

  return response.map((value) => {
    const { scope } = readBlock(value);
    if (
      !isJsonRecord(value) ||
      scope === null ||
      typeof value.created_at !== 'string' ||
      !Number.isFinite(Date.parse(value.created_at))
    ) {
      throw new ApiRequestError(200, 'invalid_response');
    }

    const user = readDirectoryUser(value.blocked);
    if (!user) throw new ApiRequestError(200, 'invalid_response');

    return { user, scope, blockedAt: value.created_at };
  });
}

function blockPath(userId: string) {
  return `/communications/blocks/${encodeURIComponent(userId)}/`;
}

export async function getContactBlock(
  session: AuthSession,
  userId: string,
  updateSession: AuthSessionUpdateHandler,
) {
  return readBlock(await getAuthenticatedJson(session, blockPath(userId), updateSession));
}

export async function updateContactBlock(
  session: AuthSession,
  userId: string,
  change: BlockChange,
  updateSession: AuthSessionUpdateHandler,
) {
  if (change.scope === null) {
    await requestAuthenticatedJson(session, blockPath(userId), updateSession, { method: 'DELETE' });
    return { scope: null };
  }
  return readBlock(
    await requestAuthenticatedJson(session, blockPath(userId), updateSession, {
      method: 'PUT',
      body: { scope: change.scope, delete_chat: change.deleteChat },
    }),
  );
}
