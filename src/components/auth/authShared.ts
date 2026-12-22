/** Reads `message` from an API response body or an RTK Query error. */
export function messageOf(value: unknown): string | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const obj = value as { message?: unknown; data?: unknown };
  if (typeof obj.message === 'string' && obj.message) return obj.message;
  if (obj.data && typeof obj.data === 'object') {
    const msg = (obj.data as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return undefined;
}

export type ToastState = { message: string; type: 'success' | 'error' } | null;
