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
    get title() {
      return i18n.t('profile.shortcut.privacy');
    },
    get summary() {
      return i18n.t('ui.policies.learn.what.information.kanya.uses.and.where.to.manage');
    },
    accent: '#1659A1',
    tint: '#EAF4FF',
    sections: [
      {
        get title() {
          return i18n.t('ui.policies.account.and.profile');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.kanya.uses.account.details.such.as.your.name.and')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.chats.and.calls');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.kanya.uses.messages.conversation.activity.and.call.history.to'),
          ];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.payments.and.earnings');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.kanya.uses.transaction.information.such.as.order.ids.amounts'),
          ];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.your.privacy.controls');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.use.edit.profile.to.change.the.information.on.your'),
            i18n.t('ui.policies.to.delete.your.account.go.to.profile.account.management'),
          ];
        },
      },
    ],
  },
  refund: {
    icon: 'refund',
    get title() {
      return i18n.t('profile.setting.refund');
    },
    get summary() {
      return i18n.t('ui.policies.check.a.coin.purchase.understand.its.status.and.gather');
    },
    accent: '#087650',
    tint: '#E8FBF5',
    sections: [
      {
        get title() {
          return i18n.t('ui.policies.cancel.a.checkout');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.if.you.haven.t.authorized.the.payment.close.the')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.check.a.payment');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.open.payments.transactions.purchase.history.to.review.your.order'),
          ];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.ask.about.a.charge.or.refund');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.for.a.duplicate.charge.missing.coins.or.a.refund'),
            i18n.t('ui.policies.keep.your.payment.receipt.never.share.your.otp.upi'),
          ];
        },
      },
    ],
  },
  community: {
    icon: 'community',
    get title() {
      return i18n.t('profile.setting.community');
    },
    get summary() {
      return i18n.t('ui.policies.treat.people.with.respect.protect.their.privacy.and.respect');
    },
    accent: '#1659A1',
    tint: '#EAF4FF',
    sections: [
      {
        get title() {
          return i18n.t('ui.policies.respect.people.and.their.boundaries');
        },
        get paragraphs() {
          return [
            i18n.t('ui.policies.do.not.harass.threaten.discriminate.against.or.pressure.anyone'),
          ];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.keep.conversations.safe');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.do.not.send.unsolicited.sexual.content.use.someone.else')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.protect.personal.information');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.do.not.share.someone.else.s.contact.details.private')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.manage.unwanted.contact');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.use.the.chat.menu.to.block.calls.messages.or')];
        },
      },
    ],
  },
  terms: {
    icon: 'terms',
    get title() {
      return i18n.t('profile.setting.terms');
    },
    get summary() {
      return i18n.t('ui.policies.use.your.own.account.respect.other.members.and.review');
    },
    accent: '#875209',
    tint: '#FFF3C7',
    sections: [
      {
        get title() {
          return i18n.t('ui.policies.your.account');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.use.accurate.account.information.and.keep.your.sign.in')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.using.kanya');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.follow.the.community.guidelines.when.using.chats.calls.and')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.coins.and.creator.earnings');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.review.the.coin.quantity.and.price.shown.at.checkout')];
        },
      },
      {
        get title() {
          return i18n.t('ui.policies.manage.your.account');
        },
        get paragraphs() {
          return [i18n.t('ui.policies.use.profile.to.manage.your.settings.if.you.choose')];
        },
      },
    ],
  },
} as const satisfies Record<string, PolicyDocument>;

export type PolicyKey = keyof typeof policies;
