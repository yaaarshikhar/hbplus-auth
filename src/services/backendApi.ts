import { Platform } from 'react-native';
import type { AuthenticatedUser, BackendVerifyResponse } from '../types/auth';
import { RESTRICTED_DOMAIN_ERROR } from '../utilities/domainValidation';

function resolveDefaultApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000';
  }

  return 'http://localhost:4000';
}

export const API_BASE_URL = resolveDefaultApiBaseUrl();

interface ErrorPayload {
  error?: string;
  code?: string;
}

export async function verifySessionWithBackend(
  idToken: string,
): Promise<AuthenticatedUser> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
  } catch {
    throw new Error(
      `Unable to reach the HB+ verification server (${API_BASE_URL}). Please ensure the backend service is running.`,
    );
  }

  let payload: Partial<BackendVerifyResponse> & ErrorPayload = {};
  try {
    payload = (await response.json()) as Partial<BackendVerifyResponse> & ErrorPayload;
  } catch {
    // Ignore JSON parse errors and fall back to status error message
  }

  if (!response.ok) {
    if (response.status === 403 && payload.code === 'DOMAIN_RESTRICTED') {
      throw new Error(RESTRICTED_DOMAIN_ERROR);
    }
    throw new Error(
      payload.error ||
        `Session verification failed with status ${response.status}.`,
    );
  }

  if (!payload.verified || !payload.user) {
    throw new Error('Invalid verification response from server.');
  }

  return payload.user;
}
