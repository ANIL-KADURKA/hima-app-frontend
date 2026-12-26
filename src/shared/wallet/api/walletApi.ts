import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type WalletSummary = { balance: number };
export type CoinPackage = {
  id: string;
  name: string;
  baseCoins: number;
  bonusCoins: number;
  totalCoins: number;
  priceInr: string;
};
export type CoinPurchase = {
  id: string;
  packageName: string;
  coins: number;
  amountInr: string;
  status: string;
  createdAt: string;
};
export type WalletTransaction = {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
};
export type CallQuote = {
  callType: 'audio' | 'video';
  balance: number;
  coinsPerMinute: number;
  isSufficient: boolean;
  availableMinutes: number;
};

function arrayResponse<T>(value: JsonValue, read: (item: JsonValue) => T | null): T[] {
  if (!Array.isArray(value)) throw new ApiRequestError(200, 'invalid_response');
  const items = value.map(read);
  if (items.some((item) => item === null)) throw new ApiRequestError(200, 'invalid_response');
  return items.filter((item): item is T => item !== null);
}

function readPackage(value: JsonValue): CoinPackage | null {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.base_coins !== 'number' ||
    typeof value.bonus_coins !== 'number' ||
    typeof value.total_coins !== 'number' ||
    typeof value.price_inr !== 'string'
  )
    return null;
  return {
    id: value.id,
    name: value.name,
    baseCoins: value.base_coins,
    bonusCoins: value.bonus_coins,
    totalCoins: value.total_coins,
    priceInr: value.price_inr,
  };
}

export async function getWallet(
  session: AuthSession,
  update: AuthSessionUpdateHandler,
): Promise<WalletSummary> {
  const value = await getAuthenticatedJson(session, '/payments/wallet/', update);
  if (!isJsonRecord(value) || typeof value.balance !== 'number')
    throw new ApiRequestError(200, 'invalid_response');
  return { balance: value.balance };
}

export async function getCoinPackages(session: AuthSession, update: AuthSessionUpdateHandler) {
  return arrayResponse(
    await getAuthenticatedJson(session, '/payments/coin-packages/', update),
    readPackage,
  );
}

export async function getPurchases(session: AuthSession, update: AuthSessionUpdateHandler) {
  return arrayResponse(
    await getAuthenticatedJson(session, '/payments/purchases/', update),
    (value) => {
      if (
        !isJsonRecord(value) ||
        typeof value.id !== 'string' ||
        typeof value.package_name !== 'string' ||
        typeof value.coins !== 'number' ||
        typeof value.amount_inr !== 'string' ||
        typeof value.status !== 'string' ||
        typeof value.created_at !== 'string'
      )
        return null;
      return {
        id: value.id,
        packageName: value.package_name,
        coins: value.coins,
        amountInr: value.amount_inr,
        status: value.status,
        createdAt: value.created_at,
      };
    },
  );
}

export async function getWalletTransactions(
  session: AuthSession,
  update: AuthSessionUpdateHandler,
) {
  return arrayResponse(
    await getAuthenticatedJson(session, '/payments/wallet/transactions/', update),
    (value) => {
      if (
        !isJsonRecord(value) ||
        typeof value.id !== 'string' ||
        typeof value.transaction_type !== 'string' ||
        typeof value.amount !== 'number' ||
        typeof value.balance_after !== 'number' ||
        typeof value.description !== 'string' ||
        typeof value.created_at !== 'string'
      )
        return null;
      return {
        id: value.id,
        type: value.transaction_type,
        amount: value.amount,
        balanceAfter: value.balance_after,
        description: value.description,
        createdAt: value.created_at,
      };
    },
  );
}

export async function getCallQuote(
  session: AuthSession,
  callType: 'audio' | 'video',
  update: AuthSessionUpdateHandler,
): Promise<CallQuote> {
  const value = await getAuthenticatedJson(
    session,
    `/payments/wallet/call-quote/?call_type=${callType}`,
    update,
  );
  if (
    !isJsonRecord(value) ||
    value.call_type !== callType ||
    typeof value.balance !== 'number' ||
    typeof value.coins_per_minute !== 'number' ||
    typeof value.is_sufficient !== 'boolean' ||
    typeof value.available_minutes !== 'number'
  )
    throw new ApiRequestError(200, 'invalid_response');
  return {
    callType,
    balance: value.balance,
    coinsPerMinute: value.coins_per_minute,
    isSufficient: value.is_sufficient,
    availableMinutes: value.available_minutes,
  };
}
