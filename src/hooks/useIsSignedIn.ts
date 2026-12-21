import { useEffect, useState } from 'react';
import { usePathname } from 'expo-router';
import { isAuthenticated } from '@/lib/sessionStorage';

const listeners = new Set<() => void>();

/** Tell every `useIsSignedIn` user to read the token again (after sign-in or log-out). */
export function notifyAuthChanged(): void {
  listeners.forEach((listener) => listener());
}

/**
 * Whether an access token is stored, like the web's AUTH_COOKIE check.
 * `null` while it is being read. It reads again on every route change and
 * whenever `notifyAuthChanged()` is called.
 */
export function useIsSignedIn(): boolean | null {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const listener = () => setVersion((v) => v + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    let active = true;
    isAuthenticated()
      .then((v) => active && setSignedIn(v))
      .catch(() => active && setSignedIn(false));
    return () => {
      active = false;
    };
  }, [pathname, version]);

  return signedIn;
}
