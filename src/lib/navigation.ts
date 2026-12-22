import { router, type Href } from 'expo-router';

/** Time after a push during which another push is ignored. */
const LOCK_MS = 800;
let lastPush = 0;

/**
 * `router.push` that ignores repeated taps. A screen takes a moment to open,
 * so a quick second tap would otherwise push the same screen twice.
 */
export function pushOnce(href: Href) {
  const now = Date.now();
  if (now - lastPush < LOCK_MS) return;
  lastPush = now;
  router.push(href);
}
