export type AuthUser = {
  id: number;
  name: string;
  email: string;
  /** When true, client may call admin-only engagement routes. */
  is_admin?: boolean;
};

export type AuthSuccessData = {
  token: string;
  user: AuthUser;
};

export type OkData = {
  ok: true;
};

export type ApiErrorEnvelope = {
  error: {
    code: string;
    message: string;
    details?: {
      fields?: Record<string, string[]>;
      [key: string]: unknown;
    };
  };
};

export type ApiSuccessEnvelope<T> = {
  data: T;
};

export class ApiError extends Error {
  readonly code: string;
  readonly details?: ApiErrorEnvelope['error']['details'];

  constructor(code: string, message: string, details?: ApiErrorEnvelope['error']['details']) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

export function getFieldErrors(details: ApiErrorEnvelope['error']['details'] | undefined) {
  const fields = details?.fields;
  if (!fields || typeof fields !== 'object') {
    return {};
  }
  const out: Record<string, string> = {};
  for (const key of Object.keys(fields)) {
    const msgs = fields[key];
    if (Array.isArray(msgs) && msgs.length > 0 && typeof msgs[0] === 'string') {
      out[key] = msgs[0];
    }
  }
  return out;
}
