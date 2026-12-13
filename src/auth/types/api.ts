export type ProviderSignInRequest = {
  id_token: string;
  device_id: string;
  device_name: string;
  platform: string;
  app_version?: string;
  referral_code?: string;
};

export type RefreshRequest = {
  refresh_token: string;
};

export type ApiErrorCode =
  | 'configuration_missing'
  | 'invalid_response'
  | 'invalid_session'
  | 'request_failed'
  | 'secure_storage_failed';
