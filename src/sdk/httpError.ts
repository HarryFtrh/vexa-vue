export type ApiErrorKind =
  'unauthorized' | 'forbidden' | 'not_found' | 'conflict' | 'validation' | 'server' | 'network';

export interface NormalizedApiError {
  status: number;
  kind: ApiErrorKind;
  message: string;
  code?: string;
  fieldErrors: Record<string, string>;
}

/**
 * Normalize backend HTTP / fetch errors (Rust/Axum/Syathir or REST JSON) into a predictable
 * structure for ERP UI handling:
 * - 401 -> unauthorized (redirect to login / unlock session)
 * - 403 -> forbidden (RBAC permission denied)
 * - 409 -> conflict (optimistic lock / concurrent stock or period lock collision)
 * - 422 -> validation (maps field-level errors directly onto form inputs)
 */
export function normalizeApiError(err: unknown): NormalizedApiError {
  if (!err || typeof err !== 'object') {
    return {
      status: 0,
      kind: 'network',
      message: typeof err === 'string' ? err : 'Unexpected network error',
      fieldErrors: {}
    };
  }

  const record = err as Record<string, unknown>;
  const status = typeof record.status === 'number' ? record.status : 0;
  const code = typeof record.code === 'string' ? record.code : undefined;
  const rawMessage = typeof record.message === 'string' && record.message.trim() ? record.message : undefined;

  const fieldErrors: Record<string, string> = {};
  const rawErrors = record.errors ?? record.fieldErrors ?? record.fields;
  if (rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)) {
    for (const [k, v] of Object.entries(rawErrors as Record<string, unknown>)) {
      if (typeof v === 'string') {
        fieldErrors[k] = v;
      } else if (Array.isArray(v) && typeof v[0] === 'string') {
        fieldErrors[k] = v[0];
      }
    }
  }

  if (status === 401) {
    return {
      status,
      kind: 'unauthorized',
      code,
      message: rawMessage ?? 'Session expired. Please sign in again.',
      fieldErrors
    };
  }
  if (status === 403) {
    return {
      status,
      kind: 'forbidden',
      code,
      message: rawMessage ?? 'You do not have permission to perform this action.',
      fieldErrors
    };
  }
  if (status === 404) {
    return {
      status,
      kind: 'not_found',
      code,
      message: rawMessage ?? 'Requested record was not found.',
      fieldErrors
    };
  }
  if (status === 409) {
    return {
      status,
      kind: 'conflict',
      code,
      message:
        rawMessage ??
        'Document conflict detected (another user updated this record or stock changed). Reload and retry.',
      fieldErrors
    };
  }
  if (status === 422 || status === 400) {
    return {
      status,
      kind: 'validation',
      code,
      message: rawMessage ?? 'Please fix the highlighted validation errors.',
      fieldErrors
    };
  }
  if (status >= 500) {
    return {
      status,
      kind: 'server',
      code,
      message: rawMessage ?? 'Internal server error. Please try again shortly.',
      fieldErrors
    };
  }

  return {
    status,
    kind: 'network',
    code,
    message: rawMessage ?? 'Unable to reach server. Check your connection.',
    fieldErrors
  };
}
