/**
 * Environment / API base configuration.
 *
 * Values load from `.env` (via `react-native-dotenv` + Babel). Copy `.env.example` → `.env`.
 * Restart Metro after changing `.env` (`npm run start:reset`).
 */
import { Platform } from 'react-native';
import {
  API_BASE_URL as ENV_API_BASE_URL,
  API_PREFIX as ENV_API_PREFIX,
  API_TIMEOUT_MS as ENV_API_TIMEOUT_MS,
  FORCE_PRODUCTION_API as ENV_FORCE_PRODUCTION,
  LOCAL_API_PORT as ENV_LOCAL_PORT,
  LOCAL_MACHINE_IP as ENV_LOCAL_IP,
  PRODUCTION_API_URL as ENV_PRODUCTION_URL,
  USE_PHYSICAL_DEVICE_LOCAL as ENV_USE_PHYSICAL,
} from '@env';

function envBool(v: string | undefined, defaultValue: boolean): boolean {
  if (v === undefined || v.trim() === '') {
    return defaultValue;
  }
  const s = v.toLowerCase();
  return s === 'true' || s === '1' || s === 'yes';
}

function trimTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, '');
}

const PRODUCTION_URL = trimTrailingSlashes(
  ENV_PRODUCTION_URL?.trim() || 'https://your-api.example.com',
);

const rawPrefix = (ENV_API_PREFIX?.trim() || '/api/v1').trim();
export const API_PREFIX =
  rawPrefix.charAt(0) === '/' ? rawPrefix : `/${rawPrefix}`;

export const API_TIMEOUT_MS = Math.max(
  3000,
  parseInt(ENV_API_TIMEOUT_MS?.trim() || '20000', 10) || 20000,
);

function localFallbackUrl(): string {
  const raw = ENV_LOCAL_PORT?.trim();
  if (!raw && __DEV__) {
    console.warn(
      '[env] LOCAL_API_PORT missing; falling back to 8000. For DDEV set it from `ddev describe` (e.g. 32810).',
    );
  }
  const port = (raw || '8000').trim();
  if (envBool(ENV_USE_PHYSICAL, false) && ENV_LOCAL_IP?.trim()) {
    return trimTrailingSlashes(`http://${ENV_LOCAL_IP.trim()}:${port}`);
  }
  if (Platform.OS === 'android') {
    return trimTrailingSlashes(`http://10.0.2.2:${port}`);
  }
  return trimTrailingSlashes(`http://127.0.0.1:${port}`);
}

function isHttpsDdevSite(url: string): boolean {
  const u = url.toLowerCase();
  return u.indexOf('https:') === 0 && u.indexOf('ddev.site') !== -1;
}

/**
 * Simulator/emulator cannot rely on DDEV HTTPS certs like macOS Safari. Rewrite to plain HTTP
 * on the host-mapped port from `ddev describe` (set LOCAL_API_PORT to match).
 */
function rewriteHttpsDdevForMobileSimulator(url: string): string | null {
  const port = (ENV_LOCAL_PORT?.trim() || '').trim();
  if (!(__DEV__ && isHttpsDdevSite(url) && port)) {
    return null;
  }
  if (Platform.OS === 'ios') {
    return trimTrailingSlashes(`http://127.0.0.1:${port}`);
  }
  if (Platform.OS === 'android') {
    return trimTrailingSlashes(`http://10.0.2.2:${port}`);
  }
  return null;
}

/**
 * Resolved API origin (scheme + host [:port]). No trailing slash. No `/api/v1`.
 */
function resolveApiBaseUrl(): string {
  if (!__DEV__ || envBool(ENV_FORCE_PRODUCTION, false)) {
    return PRODUCTION_URL;
  }
  const fromEnv = ENV_API_BASE_URL?.trim();
  if (fromEnv) {
    const trimmed = trimTrailingSlashes(fromEnv);
    const rewritten = rewriteHttpsDdevForMobileSimulator(trimmed);
    if (rewritten) {
      if (__DEV__) {
        console.warn(
          '[env] Rewrote HTTPS *.ddev.site →',
          rewritten,
          '(TLS in simulator). Set LOCAL_API_PORT from `ddev describe` → http://127.0.0.1:PORT.',
        );
      }
      return rewritten;
    }
    if (__DEV__ && isHttpsDdevSite(trimmed)) {
      console.warn(
        '[env] HTTPS *.ddev.site needs LOCAL_API_PORT (from `ddev describe`) for simulator HTTP rewrite.',
      );
    }
    return trimmed;
  }
  return localFallbackUrl();
}

export const API_BASE_URL = resolveApiBaseUrl();

export const env = {
  API_BASE_URL,
  API_PREFIX,
  API_TIMEOUT_MS,
  isDev: __DEV__,
} as const;

if (__DEV__) {
  // Simulator/device URL issues: confirm what Metro bundled (restart Metro after .env edits).
  console.log(
    '[env]',
    Platform.OS,
    'API_BASE_URL=',
    API_BASE_URL,
    'API_PREFIX=',
    API_PREFIX,
    'timeoutMs=',
    API_TIMEOUT_MS,
  );
}
