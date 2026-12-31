import { registrationContent as content } from '@/auth/content/registration';
import { PHONE_NUMBER_PATTERN } from '@/auth/constants/auth';
import type { RegistrationField, RegistrationValues } from '@/auth/types/registration';

export const REGISTRATION_FIELD_TYPE = {
  PHONE: 'phone',
  TEXT: 'text',
  CHECKBOX: 'checkbox',
} as const;

export const initialRegistrationValues: RegistrationValues = {
  phone: '',
  hasReferral: false,
  referralCode: '',
  accepted: true,
};

// JSON-compatible field definitions. Rendering and validation use the same schema.
export const registrationFields = [
  {
    type: REGISTRATION_FIELD_TYPE.PHONE,
    name: 'phone',
    get label() {
      return content.phoneLabel;
    },
    get placeholder() {
      return content.phonePlaceholder;
    },
    get helper() {
      return content.phoneHelper;
    },
    required: true,
    pattern: PHONE_NUMBER_PATTERN.source,
    inputProps: {
      keyboardType: 'phone-pad',
      autoComplete: 'tel-national',
      textContentType: 'telephoneNumber',
      maxLength: 10,
    },
  },
  {
    type: REGISTRATION_FIELD_TYPE.CHECKBOX,
    name: 'hasReferral',
    get label() {
      return content.referralToggle;
    },
  },
  {
    type: REGISTRATION_FIELD_TYPE.TEXT,
    name: 'referralCode',
    get label() {
      return content.referralLabel;
    },
    get placeholder() {
      return content.referralPlaceholder;
    },
    visibleWhen: { name: 'hasReferral', equals: true },
    inputProps: { autoCapitalize: 'characters', autoCorrect: false },
  },
  {
    type: REGISTRATION_FIELD_TYPE.CHECKBOX,
    name: 'accepted',
    get label() {
      return content.consentLabel;
    },
    required: true,
    get segments() {
      return content.consent;
    },
  },
] as const satisfies readonly RegistrationField[];
