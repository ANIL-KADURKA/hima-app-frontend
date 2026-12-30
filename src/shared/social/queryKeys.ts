export const SOCIAL_QUERY_KEYS = {
  categories: ['social', 'interest-categories'] as const,
  directoryForUser: (userId: string | undefined) => ['social', 'directory', userId] as const,
  directory: (userId: string | undefined, role: string, filter: string) =>
    ['social', 'directory', userId, role, filter] as const,
  blocklist: (userId: string | undefined) => ['communications', 'blocklist', userId] as const,
  inbox: (userId: string | undefined) => ['communications', 'inbox', userId] as const,
  messages: (userId: string | undefined, conversationId: string) =>
    ['communications', 'messages', userId, conversationId] as const,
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
  interestOnboardingSkipped: (sessionId: string | undefined) =>
    ['social', 'interest-onboarding-skipped', sessionId] as const,
} as const;
