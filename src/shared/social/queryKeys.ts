export const SOCIAL_QUERY_KEYS = {
  categories: ['social', 'interest-categories'] as const,
  directory: (userId: string | undefined, role: string, filter: string) =>
    ['social', 'directory', userId, role, filter] as const,
  chatContacts: (userId: string | undefined) => ['social', 'chat-contacts', userId] as const,
  friends: (userId: string | undefined) => ['social', 'friends', userId] as const,
  profile: (userId: string | undefined, targetUserId: string) =>
    ['social', 'profile', userId, targetUserId] as const,
  privateNote: (userId: string | undefined, targetUserId: string) =>
    ['social', 'private-note', userId, targetUserId] as const,
  following: (userId: string | undefined) => ['social', 'following', userId] as const,
  requests: (userId: string | undefined, direction: 'incoming' | 'outgoing') =>
    ['social', 'friend-requests', userId, direction] as const,
  profileInterestIds: (userId: string | undefined) =>
    ['social', 'profile-interest-ids', userId] as const,
} as const;
