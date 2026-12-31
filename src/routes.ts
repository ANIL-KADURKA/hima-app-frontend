import type { Href } from 'expo-router';

export const APP_ROUTES = {
  home: '/',
  register: '/register',
  otp: '/otp',
  gender: '/gender',
  interests: '/interests' as Href,
  wallet: '/wallet' as Href,
  coinPackages: '/coin-packages' as Href,
  purchaseHistory: '/purchase-history' as Href,
  coinActivity: '/coin-activity' as Href,
  clientPaymentsWallet: {
    pathname: '/client/payments',
    params: { tab: 'wallet' },
  } as const,
  paymentSuccess: (orderId: string) =>
    ({ pathname: '/payment-success', params: { orderId } }) as const,
  client: '/client',
  creator: '/creator',
  creatorEarnings: '/creator/earnings' as Href,
  recent: '/client/recent',
  creatorRecent: '/creator/recent',
  friends: '/client/friends',
  profile: '/client/profile',
  editProfile: '/client/edit-profile',
  creatorEditProfile: '/creator/edit-profile',
  appLanguage: '/app-language' as Href,
  support: '/support' as Href,
  myWarnings: '/my-warnings' as Href,
  report: (targetType: 'profile' | 'message', targetId: string) =>
    ({ pathname: '/report', params: { targetType, targetId } }) as Href,
  blocklist: '/blocklist' as Href,
  refundAndCancellation: '/refund-and-cancellation' as Href,
  communityGuidelines: '/community-guidelines' as Href,
  termsAndConditions: '/terms-and-conditions' as Href,
  referAndEarn: '/refer-and-earn' as Href,
  privacyPolicy: '/privacy-policy' as Href,
  deleteAccount: '/delete-account' as Href,
  accountManagement: '/account-management' as Href,
  editInterests: '/interests?mode=edit' as Href,
  publicProfile: (role: 'client' | 'creator', userId: string) =>
    role === 'client'
      ? ({ pathname: '/client/user/[userId]', params: { userId } } as const)
      : ({ pathname: '/creator/user/[userId]', params: { userId } } as const),
  conversation: (
    conversationId: string,
    participantId: string,
    name: string,
    participantDeleted = false,
  ) =>
    ({
      pathname: '/conversation/[conversationId]',
      params: {
        conversationId,
        participantId,
        name,
        ...(participantDeleted ? { participantDeleted: '1' } : {}),
      },
    }) as const,
  call: (callId: string, name = '') =>
    ({ pathname: '/call/[callId]', params: { callId, name } }) as const,
} as const;
