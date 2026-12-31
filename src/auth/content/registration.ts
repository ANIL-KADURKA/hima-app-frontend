import { brandContent } from '@/shared/content/common';
import { i18n } from '@/shared/i18n';

export const registrationContent = {
  get title() {
    return i18n.t('auth.registration.title');
  },
  get subtitle() {
    return i18n.t('auth.registration.subtitle');
  },
  get phoneLabel() {
    return i18n.t('auth.registration.phoneLabel');
  },
  get phonePlaceholder() {
    return i18n.t('auth.registration.phonePlaceholder');
  },
  get phoneHelper() {
    return i18n.t('auth.registration.phoneHelper');
  },
  get phoneHintInvalid() {
    return i18n.t('auth.registration.phoneHintInvalid');
  },
  get consentRequired() {
    return i18n.t('auth.registration.consentRequired');
  },
  get referralToggle() {
    return i18n.t('auth.registration.referralToggle');
  },
  get referralLabel() {
    return i18n.t('auth.registration.referralLabel');
  },
  get referralPlaceholder() {
    return i18n.t('auth.registration.referralPlaceholder');
  },
  get consentLabel() {
    return i18n.t('auth.registration.consentLabel');
  },
  consent: [
    {
      get text() {
        return i18n.t('auth.registration.consentPrefix');
      },
      highlighted: false,
    },
    {
      get text() {
        return i18n.t('auth.registration.terms');
      },
      highlighted: true,
    },
    {
      get text() {
        return i18n.t('auth.registration.consentJoiner');
      },
      highlighted: false,
    },
    {
      get text() {
        return i18n.t('auth.registration.guidelines');
      },
      highlighted: true,
    },
    {
      get text() {
        return i18n.t('auth.registration.consentSuffix', { brand: brandContent.name });
      },
      highlighted: false,
    },
  ],
  get submit() {
    return i18n.t('auth.registration.submit');
  },
  get sendingCode() {
    return i18n.t('auth.common.sendingCode');
  },
  get google() {
    return i18n.t('auth.registration.google');
  },
  get googleLoading() {
    return i18n.t('auth.registration.googleLoading');
  },
  get or() {
    return i18n.t('auth.registration.or');
  },
  get notice() {
    return i18n.t('auth.registration.notice');
  },
  get dismissNotice() {
    return i18n.t('auth.registration.dismissNotice');
  },
} as const;
