import { apiRequest } from './client';
import type { AuthSuccessData, OkData } from './types';

export function register(body: {
  name: string;
  email: string;
  password: string;
  timezone: string;
}) {
  return apiRequest<AuthSuccessData>('/auth/register', {
    method: 'POST',
    body: body as unknown as Record<string, unknown>,
  });
}

export function login(body: { email: string; password: string }) {
  return apiRequest<AuthSuccessData>('/auth/login', {
    method: 'POST',
    body: body as unknown as Record<string, unknown>,
  });
}

export function logout(token: string) {
  return apiRequest<OkData>('/auth/logout', {
    method: 'POST',
    token,
    body: {},
  });
}

export function forgotPassword(body: { email: string }) {
  return apiRequest<OkData>('/auth/password/forgot', {
    method: 'POST',
    body: body as unknown as Record<string, unknown>,
  });
}

export function resetPassword(body: {
  token: string;
  email: string;
  password: string;
}) {
  return apiRequest<OkData>('/auth/password/reset', {
    method: 'POST',
    body: body as unknown as Record<string, unknown>,
  });
}

export function resendEmailVerification(token: string) {
  return apiRequest<OkData>('/auth/email/resend', {
    method: 'POST',
    token,
    body: {},
  });
}
