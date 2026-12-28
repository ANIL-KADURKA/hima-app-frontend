import type { Href } from 'expo-router';

export const APP_ROUTES = {
  home: '/',
  register: '/register',
  otp: '/otp',
  gender: '/gender',
  interests: '/interests' as Href,
  client: '/client',
  creator: '/creator',
  recent: '/client/recent',
  creatorRecent: '/creator/recent',
  friends: '/client/friends',
  profile: '/client/profile',
  editProfile: '/client/edit-profile',
  creatorEditProfile: '/creator/edit-profile',
  editInterests: '/interests?mode=edit' as Href,
  publicProfile: (role: 'client' | 'creator', userId: string) =>
    role === 'client'
      ? ({ pathname: '/client/user/[userId]', params: { userId } } as const)
      : ({ pathname: '/creator/user/[userId]', params: { userId } } as const),
  chat: (role: 'client' | 'creator', userId: string) =>
    role === 'client'
      ? ({ pathname: '/client/chat/[userId]', params: { userId } } as const)
      : ({ pathname: '/creator/chat/[userId]', params: { userId } } as const),
  conversation: (conversationId: string, participantId: string, name: string) =>
    ({
      pathname: '/conversation/[conversationId]',
      params: { conversationId, participantId, name },
    }) as const,
  call: (callId: string, name = '') =>
    ({ pathname: '/call/[callId]', params: { callId, name } }) as const,
} as const;
