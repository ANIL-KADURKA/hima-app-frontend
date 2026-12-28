import type { DirectoryUser } from '@/shared/social/api/socialApi';

type DisplayableUser = Pick<DirectoryUser, 'fullName' | 'username'> & {
  displayName?: string | null;
};

export function getUserDisplayName(user: DisplayableUser | null | undefined): string {
  return user?.username || user?.displayName || user?.fullName || 'KANYA member';
}

export function getContactDisplayName(
  user: DisplayableUser | null | undefined,
  fallback = 'KANYA member',
): string {
  return user?.displayName?.trim() || user?.fullName?.trim() || fallback;
}

export function getUserInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? '')
    .join('');
}

export function getPrivateNoteKey(viewerId: string, targetUserId: string): string {
  return `hima.profile.note.${viewerId}.${targetUserId}`;
}
