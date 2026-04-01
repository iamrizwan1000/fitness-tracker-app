import { API_BASE_URL, API_PREFIX, API_TIMEOUT_MS } from '../config/env';
import type { ApiSuccessEnvelope, ApiErrorEnvelope } from './types';
import { ApiError } from './types';

function isErrorEnvelope(body: unknown): body is ApiErrorEnvelope {
  return (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof (body as ApiErrorEnvelope).error === 'object' &&
    (body as ApiErrorEnvelope).error !== null &&
    'code' in (body as ApiErrorEnvelope).error &&
    'message' in (body as ApiErrorEnvelope).error
  );
}

function isSuccessEnvelope<T>(body: unknown): body is ApiSuccessEnvelope<T> {
  return typeof body === 'object' && body !== null && 'data' in body;
}

export type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: Record<string, unknown> | FormData;
  token?: string | null;
};

function devLog(...args: unknown[]) {
  if (__DEV__) {
    console.log('[API]', ...args);
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, headers: initHeaders, ...rest } = options;

  const url = `${API_BASE_URL}${API_PREFIX}${path}`;
  const method = (rest.method as string | undefined) ?? 'GET';
  devLog(method, url);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(initHeaders as Record<string, string>),
  };

  let reqBody: string | FormData | undefined;
  if (body !== undefined) {
    if (body instanceof FormData) {
      reqBody = body;
    } else {
      headers['Content-Type'] = 'application/json';
      reqBody = JSON.stringify(body);
    }
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const init: Parameters<typeof fetch>[1] = {
    ...rest,
    headers,
    body: reqBody,
    signal: controller.signal,
  };

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (e) {
    if (controller.signal.aborted) {
      devLog('timeout', url, `${API_TIMEOUT_MS}ms`);
      throw new ApiError('TIMEOUT', `Request timed out after ${API_TIMEOUT_MS}ms`);
    }
    const err = e instanceof Error ? e : new Error(String(e));
    devLog('network error', url, err.message, err.name);
    throw e;
  } finally {
    clearTimeout(timeoutId);
  }

  const text = await res.text();
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new ApiError('INVALID_JSON', text?.slice(0, 200) || 'Empty response');
  }

  if (!res.ok) {
    devLog('HTTP error', res.status, url, text?.slice(0, 500));
    if (isErrorEnvelope(json)) {
      throw new ApiError(
        json.error.code,
        json.error.message,
        json.error.details as ApiErrorEnvelope['error']['details'],
      );
    }
    const msg =
      typeof json === 'object' &&
      json !== null &&
      'message' in json &&
      typeof (json as { message: unknown }).message === 'string'
        ? (json as { message: string }).message
        : `Request failed (${res.status})`;
    throw new ApiError(String(res.status), msg);
  }

  if (!isSuccessEnvelope<T>(json)) {
    devLog('invalid envelope', url, text?.slice(0, 300));
    throw new ApiError('INVALID_RESPONSE', 'Response missing data envelope');
  }

  devLog(res.status, 'ok', path);
  return json.data;
}
