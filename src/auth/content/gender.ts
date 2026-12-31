import { i18n } from '@/shared/i18n';

export const genderContent = {
  get title() {
    return i18n.t('auth.gender.title');
  },
  get subtitle() {
    return i18n.t('auth.gender.subtitle');
  },
  get male() {
    return i18n.t('auth.gender.male');
  },
  get maleDescription() {
    return i18n.t('auth.gender.maleDescription');
  },
  get female() {
    return i18n.t('auth.gender.female');
  },
  get femaleDescription() {
    return i18n.t('auth.gender.femaleDescription');
  },
  get rolePrompt() {
    return i18n.t('auth.gender.rolePrompt');
  },
  get client() {
    return i18n.t('auth.gender.client');
  },
  get clientDescription() {
    return i18n.t('auth.gender.clientDescription');
  },
  get creator() {
    return i18n.t('auth.gender.creator');
  },
  get creatorDescription() {
    return i18n.t('auth.gender.creatorDescription');
  },
  get continue() {
    return i18n.t('auth.gender.continue');
  },
  get saving() {
    return i18n.t('auth.gender.saving');
  },
  get saveFailed() {
    return i18n.t('auth.gender.saveFailed');
  },
} as const;

export const genderOptions = [
  {
    value: 'male',
    get label() {
      return genderContent.male;
    },
    get description() {
      return genderContent.maleDescription;
    },
    requiresRole: false,
  },
  {
    value: 'female',
    get label() {
      return genderContent.female;
    },
    get description() {
      return genderContent.femaleDescription;
    },
    requiresRole: true,
  },
] as const;

export const roleOptions = [
  {
    value: 'CLIENT',
    get label() {
      return genderContent.client;
    },
    get description() {
      return genderContent.clientDescription;
    },
  },
  {
    value: 'CREATOR',
    get label() {
      return genderContent.creator;
    },
    get description() {
      return genderContent.creatorDescription;
    },
  },
] as const;

export type GenderSelection = (typeof genderOptions)[number]['value'];
export type RoleSelection = (typeof roleOptions)[number]['value'];
