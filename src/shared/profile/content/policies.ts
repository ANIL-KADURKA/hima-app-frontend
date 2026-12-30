import { i18n } from '@/shared/i18n';

type PolicyDocument = {
  icon: 'refund' | 'community' | 'terms' | 'privacy';
  title: string;
  summary: string;
  accent: string;
  tint: string;
  sections: readonly {
    title: string;
    paragraphs: readonly string[];
  }[];
};

export const policies = {
  privacy: {
    icon: 'privacy',
    title: i18n.t('profile.shortcut.privacy'),
    summary:
      'Learn what information Kanya uses and where to manage your profile, contacts, and account.',
    accent: '#1659A1',
    tint: '#EAF4FF',
    sections: [
      {
        title: 'Account and profile',
        paragraphs: [
          'Kanya uses account details such as your name and sign-in contact information. Your display name, profile picture or avatar, and details you add to your public profile can be visible to other members.',
        ],
      },
      {
        title: 'Chats and calls',
        paragraphs: [
          'Kanya uses messages, conversation activity, and call history to provide chats, calls, and the Recents list. Your messages are visible to the people in the conversation.',
        ],
      },
      {
        title: 'Payments and earnings',
        paragraphs: [
          'Kanya uses transaction information, such as order IDs, amounts, and payment status, to maintain client coin balances and purchase history. Creator accounts can view their earnings balance and transactions.',
        ],
      },
      {
        title: 'Your privacy controls',
        paragraphs: [
          'Use Edit Profile to change the information on your profile. You can block calls, messages, or both, and review those choices in My Blocklist.',
          'To delete your account, go to Profile → Account Management. Messages you previously sent remain visible to other conversation participants with your profile marked as deleted.',
        ],
      },
    ],
  },
  refund: {
    icon: 'refund',
    title: i18n.t('profile.setting.refund'),
    summary:
      'Check a coin purchase, understand its status, and gather the details for a payment issue.',
    accent: '#087650',
    tint: '#E8FBF5',
    sections: [
      {
        title: 'Cancel a checkout',
        paragraphs: [
          'If you haven’t authorized the payment, close the checkout to stop. If you already authorized it, check the purchase status before starting another payment.',
        ],
      },
      {
        title: 'Check a payment',
        paragraphs: [
          'Open Payments → Transactions → Purchase History to review your order. If a purchase is pending, check its status before trying again to avoid a duplicate payment.',
        ],
      },
      {
        title: 'Ask about a charge or refund',
        paragraphs: [
          'For a duplicate charge, missing coins, or a refund question, have your order ID, payment date, and amount ready when contacting support.',
          'Keep your payment receipt. Never share your OTP, UPI PIN, password, or full card number.',
        ],
      },
    ],
  },
  community: {
    icon: 'community',
    title: i18n.t('profile.setting.community'),
    summary:
      'Treat people with respect, protect their privacy, and respect their boundaries in chats and calls.',
    accent: '#1659A1',
    tint: '#EAF4FF',
    sections: [
      {
        title: 'Respect people and their boundaries',
        paragraphs: [
          'Do not harass, threaten, discriminate against, or pressure anyone. If someone declines a request or ends a conversation, respect their decision.',
        ],
      },
      {
        title: 'Keep conversations safe',
        paragraphs: [
          'Do not send unsolicited sexual content, use someone else’s identity, spam others, or ask for passwords, OTPs, or money outside the app.',
        ],
      },
      {
        title: 'Protect personal information',
        paragraphs: [
          'Do not share someone else’s contact details, private messages, photos, or recordings without their permission.',
        ],
      },
      {
        title: 'Manage unwanted contact',
        paragraphs: [
          'Use the chat menu to block calls, messages, or both. You can change your choices in Profile → My Blocklist.',
        ],
      },
    ],
  },
  terms: {
    icon: 'terms',
    title: i18n.t('profile.setting.terms'),
    summary:
      'Use your own account, respect other members, and review the details of any purchase you make.',
    accent: '#875209',
    tint: '#FFF3C7',
    sections: [
      {
        title: 'Your account',
        paragraphs: [
          'Use accurate account information and keep your sign-in details secure. Do not use another person’s account or share your verification codes.',
        ],
      },
      {
        title: 'Using Kanya',
        paragraphs: [
          'Follow the Community Guidelines when using chats, calls, and profiles. Only share content that you have permission to use.',
        ],
      },
      {
        title: 'Coins and creator earnings',
        paragraphs: [
          'Review the coin quantity and price shown at checkout before authorizing a purchase. Clients can review their coin balance in Payments. Creators can review their balance and transactions in Earnings.',
        ],
      },
      {
        title: 'Manage your account',
        paragraphs: [
          'Use Profile to manage your settings. If you choose to delete your account, review the balance and deletion information shown before confirming.',
        ],
      },
    ],
  },
} as const satisfies Record<string, PolicyDocument>;

export type PolicyKey = keyof typeof policies;
