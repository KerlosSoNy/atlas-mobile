// Atlas Mobile - environment config (values come from .env, see .env.example)
function required(name: string, value: string | undefined): string {
  if (!value) {
    console.warn(`[env] ${name} is not set. Copy .env.example to .env and fill it in.`);
    return '';
  }
  return value;
}

// Expo only inlines EXPO_PUBLIC_* when accessed as a literal `process.env.X`.
export const API_URL = required('EXPO_PUBLIC_API_URL', process.env.EXPO_PUBLIC_API_URL).replace(/\/+$/, '');
export const API_KEY = required('EXPO_PUBLIC_API_KEY', process.env.EXPO_PUBLIC_API_KEY);
export const TENANT_ID = required('EXPO_PUBLIC_TENANT_ID', process.env.EXPO_PUBLIC_TENANT_ID);
