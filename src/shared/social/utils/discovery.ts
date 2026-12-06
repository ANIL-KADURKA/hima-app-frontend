import type { InterestCategory } from '@/shared/social/api/socialApi';

export type DiscoveryFilter = 'chats' | 'all' | 'new' | { category: InterestCategory };

export function getDiscoveryFilterKey(filter: DiscoveryFilter): string {
  return typeof filter === 'string' ? filter : `category:${filter.category.code}`;
}

export function getDirectorySearchText(fullName: string | null, username: string | null): string {
  return `${fullName ?? ''} ${username ?? ''}`.toLocaleLowerCase();
}
