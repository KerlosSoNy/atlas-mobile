// Same limits as the web AccountDetails: JPG or PNG, up to 5 MB.
export const MAX_BYTES = 5 * 1024 * 1024;
export const TYPES = ['image/jpeg', 'image/png'];
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ToastState = { message: string; type: 'success' | 'error' };
export type ShowToast = (message: string, type: 'success' | 'error') => void;

export function errorMessage(err: unknown): string | undefined {
  const data = (err as { data?: { message?: unknown } } | undefined)?.data;
  return typeof data?.message === 'string' && data.message ? data.message : undefined;
}
