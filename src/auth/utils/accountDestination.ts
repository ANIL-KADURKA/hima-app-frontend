import { APP_ROUTES } from '@/routes';

export type AccountDestination = typeof APP_ROUTES.creator | typeof APP_ROUTES.client;

export function getAccountDestination(roleCodes: readonly string[]): AccountDestination | null {
  if (roleCodes.includes('CREATOR')) return APP_ROUTES.creator;
  if (roleCodes.includes('CLIENT') || roleCodes.includes('ADMIN')) return APP_ROUTES.client;
  return null;
}
