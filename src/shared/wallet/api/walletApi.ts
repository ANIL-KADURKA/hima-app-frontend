import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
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
  isPopular: boolean;
};
export type CoinPurchase = {
  id: string;
  orderId: string;
  packageName: string;
  coins: number;
  amountInr: string;
  status: string;
  provider: string;
  providerReference: string;
  receiptNumber: string;
  currency: string;
  paidAt: string | null;
  paymentMethod: string;
  bankReference: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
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
export type PaymentOrder = {
  id: string;
  status: string;
  providerOrderId: string;
  paymentSessionId: string;
  paymentEnvironment: 'sandbox' | 'production';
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
    typeof value.price_inr !== 'string' ||
    typeof value.is_popular !== 'boolean'
  )
    return null;
  return {
    id: value.id,
    name: value.name,
    baseCoins: value.base_coins,
    bonusCoins: value.bonus_coins,
    totalCoins: value.total_coins,
    priceInr: value.price_inr,
    isPopular: value.is_popular,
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

function readPaymentOrder(value: JsonValue): PaymentOrder {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.status !== 'string' ||
    typeof value.provider_order_id !== 'string' ||
    typeof value.payment_session_id !== 'string' ||
    (value.payment_environment !== 'sandbox' && value.payment_environment !== 'production')
  )
    throw new ApiRequestError(200, 'invalid_response');
  return {
    id: value.id,
    status: value.status,
    providerOrderId: value.provider_order_id,
    paymentSessionId: value.payment_session_id,
    paymentEnvironment: value.payment_environment,
  };
}

export async function createPaymentOrder(
  session: AuthSession,
  update: AuthSessionUpdateHandler,
  packageId: string,
  idempotencyKey: string,
) {
  return readPaymentOrder(
    await requestAuthenticatedJson(session, '/payments/orders/', update, {
      method: 'POST',
      body: { package_id: packageId, idempotency_key: idempotencyKey },
    }),
  );
}

export async function verifyPaymentOrder(
  session: AuthSession,
  update: AuthSessionUpdateHandler,
  orderId: string,
) {
  const value = await requestAuthenticatedJson(
    session,
    `/payments/orders/${orderId}/verify/`,
    update,
    { method: 'POST' },
  );
  if (!isJsonRecord(value) || typeof value.status !== 'string')
    throw new ApiRequestError(200, 'invalid_response');
  return { status: value.status };
}

export async function getPurchases(session: AuthSession, update: AuthSessionUpdateHandler) {
  return arrayResponse(
    await getAuthenticatedJson(session, '/payments/purchases/', update),
    (value) => {
      if (
        !isJsonRecord(value) ||
        typeof value.id !== 'string' ||
        typeof value.order !== 'string' ||
        typeof value.package_name !== 'string' ||
        typeof value.coins !== 'number' ||
        typeof value.amount_inr !== 'string' ||
        typeof value.status !== 'string' ||
        typeof value.provider !== 'string' ||
        typeof value.provider_reference !== 'string' ||
        typeof value.receipt_number !== 'string' ||
        typeof value.currency !== 'string' ||
        (value.paid_at !== null && typeof value.paid_at !== 'string') ||
        typeof value.payment_method !== 'string' ||
        typeof value.bank_reference !== 'string' ||
        (value.customer_name !== null && typeof value.customer_name !== 'string') ||
        (value.customer_email !== null && typeof value.customer_email !== 'string') ||
        (value.customer_phone !== null && typeof value.customer_phone !== 'string') ||
        typeof value.created_at !== 'string'
      )
        return null;
      return {
        id: value.id,
        orderId: value.order,
        packageName: value.package_name,
        coins: value.coins,
        amountInr: value.amount_inr,
        status: value.status,
        provider: value.provider,
        providerReference: value.provider_reference,
        receiptNumber: value.receipt_number,
        currency: value.currency,
        paidAt: value.paid_at,
        paymentMethod: value.payment_method,
        bankReference: value.bank_reference,
        customerName: value.customer_name,
        customerEmail: value.customer_email,
        customerPhone: value.customer_phone,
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
