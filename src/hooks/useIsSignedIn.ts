import { useEffect, useSyncExternalStore } from 'react';
import { getAuthSnapshot, loadAuthSession, subscribeAuth } from '@/lib/sessionStorage';

/**
 * Tell every `useIsSignedIn` user to read the auth state again. `storeToken`
 * and `clearAccessToken` already do this; it stays for older callers.
 */
export function notifyAuthChanged(): void {
  // Reading the token re-checks its expiry, which clears it (and notifies) if it ran out.
  void loadAuthSession();
}

/**
 * Whether a valid access token is held, like the web's AUTH_COOKIE check.
 * `null` until the stored token has been read once at startup. Every screen
 * shares the same in-memory state, so sign-in, log-out and a 401 update them all.
 */
export function useIsSignedIn(): boolean | null {
  const signedIn = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot);

  useEffect(() => {
    void loadAuthSession();
  }, []);

  return signedIn;
}
