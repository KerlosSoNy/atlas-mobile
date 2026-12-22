// Atlas Mobile - Session Storage Utilities
// Based on the web's src/lib/session.ts (../atlas), adapted for React Native.
// The access token lives in SecureStore and is cached in memory after the first read.

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'access_token';
const ACCESS_TOKEN_EXPIRES_AT_KEY = 'access_token_expires_at';
const REFRESH_TOKEN_KEY = 'refresh_token';
const SESSION_ID_KEY = 'session_id';
const CUSTOMER_ID_KEY = 'customer_id';

// ---------------------------------------------------------------------------
// Auth session: one in-memory copy, shared by baseQuery and useIsSignedIn.
// ---------------------------------------------------------------------------

type AuthSession = { token: string | null; expiresAt: number | null };

let session: AuthSession = { token: null, expiresAt: null };
let loaded = false;
let loading: Promise<void> | null = null;
const authListeners = new Set<() => void>();

function emitAuthChanged(): void {
  authListeners.forEach((listener) => listener());
}

/** Accepts an ISO date, or epoch seconds / milliseconds. Returns ms, or null. */
function parseExpiresAt(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const asNumber = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(asNumber)) return asNumber < 1e12 ? asNumber * 1000 : asNumber;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? null : parsed;
}

function setSession(next: AuthSession): void {
  const changed = !loaded || next.token !== session.token;
  session = next;
  loaded = true;
  if (changed) emitAuthChanged();
}

/** Reads the token from SecureStore once. Later calls reuse the same promise. */
export function loadAuthSession(): Promise<void> {
  if (loaded) return Promise.resolve();
  loading ??= (async () => {
    try {
      const [token, expiresAt] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(ACCESS_TOKEN_EXPIRES_AT_KEY),
      ]);
      // A sign-in may have finished while we were reading; keep its token.
      if (!loaded) setSession({ token, expiresAt: parseExpiresAt(expiresAt) });
    } catch {
      if (!loaded) setSession({ token: null, expiresAt: null });
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** Subscribe to sign-in / sign-out changes (for useSyncExternalStore). */
export function subscribeAuth(listener: () => void): () => void {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

/** `null` until the stored token has been read, then whether a valid token is held. */
export function getAuthSnapshot(): boolean | null {
  if (!loaded) return null;
  return !!session.token && !isExpired(session.expiresAt);
}

function isExpired(expiresAt: number | null): boolean {
  return expiresAt !== null && Date.now() >= expiresAt;
}

/** Saves the token (always in SecureStore) and, when the server sends it, its expiry. */
export async function storeToken(token: string, expiresAt?: string | number | null): Promise<void> {
  const expiresAtMs = parseExpiresAt(expiresAt);
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  if (expiresAtMs !== null) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_EXPIRES_AT_KEY, String(expiresAtMs));
  } else {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_EXPIRES_AT_KEY);
  }
  setSession({ token, expiresAt: expiresAtMs });
}

/**
 * The cached access token, or null. An expired token is cleared (with the
 * customer id) and the unauthorized handler runs, as on a 401.
 */
export async function getAccessToken(): Promise<string | null> {
  await loadAuthSession();
  if (session.token && isExpired(session.expiresAt)) {
    await signOutLocally();
    handleUnauthorized();
    return null;
  }
  return session.token;
}

export async function clearAccessToken(): Promise<void> {
  setSession({ token: null, expiresAt: null });
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(ACCESS_TOKEN_EXPIRES_AT_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}

/** Drops the token and customer id, but keeps the guest session_id (as LogoutButton). */
export async function signOutLocally(): Promise<void> {
  await Promise.all([clearAccessToken(), clearCustomerId()]);
}

// ---------------------------------------------------------------------------
// Unauthorized handler: app/_layout.tsx registers it (reset caches, go Home).
// It lives here so baseQuery does not import the store (store imports baseQuery).
// ---------------------------------------------------------------------------

let unauthorizedHandler: (() => void) | null = null;
let unauthorizedPending = false;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

/** Runs the handler once, even when several requests fail together. */
export function handleUnauthorized(): void {
  if (unauthorizedPending) return;
  unauthorizedPending = true;
  setTimeout(() => {
    unauthorizedPending = false;
    unauthorizedHandler?.();
  }, 0);
}

// Session ID for guest users
export async function storeSessionId(sessionId: string): Promise<void> {
  await AsyncStorage.setItem(SESSION_ID_KEY, sessionId);
}

export async function getSessionId(): Promise<string | null> {
  return await AsyncStorage.getItem(SESSION_ID_KEY);
}

/** A random v4 UUID, without the banned `uuid` package. */
function uuidv4(): string {
  const bytes = new Uint8Array(16);
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto;
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * The guest cart session, as the web's getGuestSessionId(): reuse the stored id,
 * or create one. The server ties a guest's cart to it.
 */
export async function getOrCreateSessionId(): Promise<string> {
  const existing = await AsyncStorage.getItem(SESSION_ID_KEY);
  if (existing) return existing;
  const id = uuidv4();
  await AsyncStorage.setItem(SESSION_ID_KEY, id);
  return id;
}

export async function clearSessionId(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_ID_KEY);
}

// Customer ID
export async function storeCustomerId(customerId: string): Promise<void> {
  await AsyncStorage.setItem(CUSTOMER_ID_KEY, customerId);
}

export async function getCustomerId(): Promise<string | null> {
  return await AsyncStorage.getItem(CUSTOMER_ID_KEY);
}

export async function clearCustomerId(): Promise<void> {
  await AsyncStorage.removeItem(CUSTOMER_ID_KEY);
}

// Clear all session data
export async function clearAllSessionData(): Promise<void> {
  await clearAccessToken();
  await AsyncStorage.removeItem(SESSION_ID_KEY);
  await AsyncStorage.removeItem(CUSTOMER_ID_KEY);
}

// Check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken();
  return !!token;
}