import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';

export type CreatorEarningsTransaction = {
  id: string;
  amountPaise: number;
  description: string;
  createdAt: string;
};

export async function getCreatorEarnings(session: AuthSession, update: AuthSessionUpdateHandler) {
  const response = await getAuthenticatedJson(session, '/payments/creator/earnings/', update);
  if (
    !isJsonRecord(response) ||
    typeof response.balance_paise !== 'number' ||
    !Number.isSafeInteger(response.balance_paise) ||
    !Array.isArray(response.transactions)
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }

  const transactions = response.transactions.map((entry): CreatorEarningsTransaction => {
    if (
      !isJsonRecord(entry) ||
      typeof entry.id !== 'string' ||
      typeof entry.amount_paise !== 'number' ||
      !Number.isSafeInteger(entry.amount_paise) ||
      typeof entry.description !== 'string' ||
      typeof entry.created_at !== 'string' ||
      !Number.isFinite(Date.parse(entry.created_at))
    ) {
      throw new ApiRequestError(200, 'invalid_response');
    }

    return {
      id: entry.id,
      amountPaise: entry.amount_paise,
      description: entry.description,
      createdAt: entry.created_at,
    };
  });

  const minimum = response.minimum_withdrawal_paise;
  const minimumWithdrawalPaise =
    typeof minimum === 'number' && Number.isSafeInteger(minimum) && minimum > 0 ? minimum : null;

  return { balancePaise: response.balance_paise, minimumWithdrawalPaise, transactions };
}
