import { i18n } from '@/shared/i18n';

export const genderContent = {
  title: i18n.t('auth.gender.title'),
  subtitle: i18n.t('auth.gender.subtitle'),
  male: i18n.t('auth.gender.male'),
  maleDescription: i18n.t('auth.gender.maleDescription'),
  female: i18n.t('auth.gender.female'),
  femaleDescription: i18n.t('auth.gender.femaleDescription'),
  rolePrompt: i18n.t('auth.gender.rolePrompt'),
  client: i18n.t('auth.gender.client'),
  clientDescription: i18n.t('auth.gender.clientDescription'),
  creator: i18n.t('auth.gender.creator'),
  creatorDescription: i18n.t('auth.gender.creatorDescription'),
  continue: i18n.t('auth.gender.continue'),
  saving: i18n.t('auth.gender.saving'),
  saveFailed: i18n.t('auth.gender.saveFailed'),
} as const;

export const genderOptions = [
  {
    value: 'male',
    label: genderContent.male,
    description: genderContent.maleDescription,
    requiresRole: false,
  },
  {
    value: 'female',
    label: genderContent.female,
    description: genderContent.femaleDescription,
    requiresRole: true,
  },
] as const;

export const roleOptions = [
  {
    value: 'CLIENT',
    label: genderContent.client,
    description: genderContent.clientDescription,
  },
  {
    value: 'CREATOR',
    label: genderContent.creator,
    description: genderContent.creatorDescription,
  },
] as const;

export type GenderSelection = (typeof genderOptions)[number]['value'];
export type RoleSelection = (typeof roleOptions)[number]['value'];
