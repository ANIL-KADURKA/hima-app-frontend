import { phoneCountry } from '@/shared/content/common';
import { i18n } from '@/shared/i18n';

export const otpContent = {
  get title() {
    return i18n.t('auth.otp.title');
  },
  subtitle: (length: number) => i18n.t('auth.otp.subtitle', { length }),
  formatPhone: (phone: string) => {
    const splitIndex = Math.ceil(phone.length / 2);
    return `${phoneCountry.dialCode} ${phone.slice(0, splitIndex)} ${phone.slice(splitIndex)}`;
  },
  get changeNumber() {
    return i18n.t('auth.otp.changeNumber');
  },
  get codeLabel() {
    return i18n.t('auth.otp.codeLabel');
  },
  digitLabel: (digit: number, length: number) => i18n.t('auth.otp.digitLabel', { digit, length }),
  inputLabel: (length: number) => i18n.t('auth.otp.inputLabel', { length }),
  get inputHint() {
    return i18n.t('auth.otp.inputHint');
  },
  get helper() {
    return i18n.t('auth.otp.helper');
  },
  get resendHint() {
    return i18n.t('auth.otp.resendHint');
  },
  get resend() {
    return i18n.t('auth.otp.resend');
  },
  get sendingCode() {
    return i18n.t('auth.common.sendingCode');
  },
  get verifying() {
    return i18n.t('auth.otp.verifying');
  },
  get resendLabel() {
    return i18n.t('auth.otp.resendLabel');
  },
  resendCountdown: (seconds: number) => {
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    return i18n.t('auth.otp.resendCountdown', { time });
  },
  resendCountdownLabel: (seconds: number) => i18n.t('auth.otp.resendCountdownLabel', { seconds }),
  get submit() {
    return i18n.t('auth.otp.submit');
  },
  get footer() {
    return i18n.t('auth.otp.footer');
  },
} as const;
