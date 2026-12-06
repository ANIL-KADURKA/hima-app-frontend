export function getApiBaseUrl(): string | null {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  return baseUrl || null;
}
