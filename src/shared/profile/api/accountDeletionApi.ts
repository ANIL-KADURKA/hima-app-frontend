import { i18n } from '@/shared/i18n';
import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export const deletionReasons = [
  {
    value: 'no_longer_use',
    get label() {
      return i18n.t('ui.account.deletion.api.i.no.longer.use.kanya');
    },
  },
  {
    value: 'privacy',
    get label() {
      return i18n.t('ui.account.deletion.api.privacy.concerns');
    },
  },
  {
    value: 'experience',
    get label() {
      return i18n.t('ui.account.deletion.api.i.had.a.bad.experience');
    },
  },
  {
    value: 'technical',
    get label() {
      return i18n.t('ui.account.deletion.api.technical.issues');
    },
  },
  {
    value: 'other',
    get label() {
      return i18n.t('ui.account.deletion.api.other');
    },
  },
  {
    value: 'prefer_not_to_say',
    get label() {
      return i18n.t('ui.account.deletion.api.prefer.not.to.say');
    },
  },
] as const;

export type AccountDeletionReason = (typeof deletionReasons)[number]['value'];

export type AccountDeletionSubmission = {
  reason: AccountDeletionReason;
  details: string;
  balances: { coins: number; earningsPaise: number };
};

const endpoint = '/users/me/deletion/';

function readDeletionStatus(value: JsonValue) {
  if (
    !isJsonRecord(value) ||
    (value.status !== 'ready' && value.status !== 'pending' && value.status !== 'deleted') ||
    typeof value.coin_balance !== 'number' ||
    !Number.isSafeInteger(value.coin_balance) ||
    typeof value.earnings_balance_paise !== 'number' ||
    !Number.isSafeInteger(value.earnings_balance_paise) ||
    typeof value.payment_pending !== 'boolean' ||
    typeof value.settlement_required !== 'boolean'
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return {
    status: value.status,
    coinBalance: value.coin_balance,
    earningsPaise: value.earnings_balance_paise,
    paymentPending: value.payment_pending,
    settlementRequired: value.settlement_required,
    reasonDetails: typeof value.reason_details === 'string' ? value.reason_details : '',
    reason: deletionReasons.find(({ value: reason }) => reason === value.reason)?.value,
  };
}

export async function getAccountDeletion(session: AuthSession, onUpdate: AuthSessionUpdateHandler) {
  return readDeletionStatus(await getAuthenticatedJson(session, endpoint, onUpdate));
}

export async function submitAccountDeletion(
  session: AuthSession,
  submission: AccountDeletionSubmission,
  onUpdate: AuthSessionUpdateHandler,
) {
  return readDeletionStatus(
    await requestAuthenticatedJson(session, endpoint, onUpdate, {
      method: 'POST',
      body: {
        reason: submission.reason,
        reason_details: submission.details,
        confirm: true,
        confirmed_balances: {
          coin_balance: submission.balances.coins,
          earnings_balance_paise: submission.balances.earningsPaise,
        },
      },
    }),
  );
}

export async function cancelAccountDeletion(
  session: AuthSession,
  onUpdate: AuthSessionUpdateHandler,
) {
  await requestAuthenticatedJson(session, endpoint, onUpdate, { method: 'DELETE' });
}
