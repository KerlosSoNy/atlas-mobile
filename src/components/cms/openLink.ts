import { Linking } from 'react-native';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';

/**
 * Opens a CMS link. External links go to the browser; site paths ("/shop?subject=Maths")
 * are pushed as app routes, which mirror the web's paths. A bare "#anchor" or empty href does nothing.
 */
export function openLink(href: string | undefined | null) {
  const h = (href ?? '').trim();
  if (!h || h.startsWith('#')) return;
  if (/^(https?:|mailto:|tel:|whatsapp:)/i.test(h)) {
    void Linking.openURL(h);
    return;
  }
  // Strip the hash: routes have no anchors.
  const path = h.split('#')[0] || '/';
  pushOnce((path.startsWith('/') ? path : `/${path}`) as Href);
}
