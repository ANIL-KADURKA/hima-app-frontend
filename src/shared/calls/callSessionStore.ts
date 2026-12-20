import type { CallCredentials } from '@/shared/calls/api/callSessionApi';

let activeCallCredentials: CallCredentials | null = null;

export function setActiveCallCredentials(credentials: CallCredentials) {
  activeCallCredentials = credentials;
}

export function getActiveCallCredentials(callId: string): CallCredentials | null {
  return activeCallCredentials?.call.id === callId ? activeCallCredentials : null;
}

export function clearActiveCallCredentials(callId: string) {
  if (activeCallCredentials?.call.id === callId) activeCallCredentials = null;
}
