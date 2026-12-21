// Atlas Mobile - Session Storage Utilities
// Migrated from /Users/kero/Work/o-projects/atlas/src/lib/session.ts
// Adapted for React Native mobile with SecureStore

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const SESSION_ID_KEY = 'session_id';
const CUSTOMER_ID_KEY = 'customer_id';

// Secure store for sensitive data
export async function storeToken(token: string, isSensitive = true): Promise<void> {
  if (isSensitive) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  } else {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
}

export async function getAccessToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function clearAccessToken(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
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
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await AsyncStorage.removeItem(SESSION_ID_KEY);
  await AsyncStorage.removeItem(CUSTOMER_ID_KEY);
}

// Check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken();
  return !!token;
}