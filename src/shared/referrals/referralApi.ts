import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

function invalid(): never {
  throw new ApiRequestError(200, 'invalid_response');
}

function count(value: JsonValue | undefined): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) return invalid();
  return value;
}

function readRule(value: JsonValue | undefined) {
  if (value === undefined || !isJsonRecord(value)) return invalid();
  const milestone = value.milestone;
  if (
    milestone !== 'signup' &&
    milestone !== 'onboarding' &&
    milestone !== 'calls' &&
    milestone !== 'purchase'
  )
    return invalid();
  return {
    milestone,
    rewardAmount: count(value.reward_amount),
    requiredCalls: count(value.required_calls),
    minimumCallSeconds: count(value.minimum_call_seconds),
  };
}

export type ReferralMilestone = ReturnType<typeof readRule>;

export async function getReferralSummary(
  session: AuthSession,
  updateSession: AuthSessionUpdateHandler,
) {
  const value = await getAuthenticatedJson(session, '/payments/referrals/', updateSession);
  if (
    !isJsonRecord(value) ||
    !isJsonRecord(value.rule) ||
    !Array.isArray(value.rules) ||
    !Array.isArray(value.referrals)
  ) {
    return invalid();
  }
  const { role } = value.rule;
  if (role !== 'CLIENT' && role !== 'CREATOR') return invalid();
  return {
    role,
    rules: value.rules.map((entry) => {
      if (!isJsonRecord(entry)) return invalid();
      const { invitee_role: inviteeRole, enabled } = entry;
      if ((inviteeRole !== 'CLIENT' && inviteeRole !== 'CREATOR') || typeof enabled !== 'boolean') {
        return invalid();
      }
      return { ...readRule(entry), inviteeRole, enabled };
    }),
    awaitingRoleCount: count(value.awaiting_role_count),
    shareUrl: typeof value.share_url === 'string' ? value.share_url : null,
    code: typeof value.code === 'string' ? value.code : null,
    pendingCount: count(value.pending_count),
    paidCount: count(value.paid_count),
    totalEarned: count(value.total_earned),
    referrals: value.referrals.map((entry) => {
      if (
        !isJsonRecord(entry) ||
        typeof entry.id !== 'string' ||
        typeof entry.created_at !== 'string'
      ) {
        return invalid();
      }
      return {
        ...readRule(entry),
        id: entry.id,
        inviteeRole:
          entry.invitee_role === 'CLIENT' || entry.invitee_role === 'CREATOR'
            ? entry.invitee_role
            : null,
        progress: count(entry.progress),
        createdAt: entry.created_at,
        paidAt: typeof entry.paid_at === 'string' ? entry.paid_at : null,
      };
    }),
  };
}
