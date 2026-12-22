import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

type Row = { key: string; ns: 'dashboard' | 'nav'; label: string; icon: keyof typeof Ionicons.glyphMap; href: Href };

// Same links as the web DashboardNav (DASHBOARD_LINKS), limited to the screens the app has.
// Guests track orders from `app/track-order.tsx`, which is not listed here.
const ROWS: Row[] = [
  { key: 'account', ns: 'dashboard', label: 'nav.account', icon: 'person-outline', href: '/account' as Href },
  { key: 'library', ns: 'dashboard', label: 'nav.library', icon: 'book-outline', href: '/library' as Href },
  { key: 'favorites', ns: 'dashboard', label: 'nav.favorites', icon: 'heart-outline', href: '/favorites' as Href },
  { key: 'orders', ns: 'dashboard', label: 'nav.orders', icon: 'receipt-outline', href: '/orders' as Href },
  { key: 'rewards', ns: 'dashboard', label: 'nav.rewards', icon: 'gift-outline', href: '/rewards' as Href },
  { key: 'addresses', ns: 'dashboard', label: 'nav.addresses', icon: 'location-outline', href: '/addresses' as Href },
  // Mobile only: the web has no settings page (theme + language).
  { key: 'settings', ns: 'dashboard', label: 'nav.settings', icon: 'settings-outline', href: '/settings' as Href },
];

/** Signed-in profile menu: account, library, favourites, orders, rewards, addresses and app settings. */
export function ProfileMenu() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isRTL = useIsRTL();

  return (
    <View className="overflow-hidden rounded-2xl border border-line bg-background">
      {ROWS.map((row, i) => (
        <Pressable
          key={row.key}
          accessibilityRole="button"
          onPress={() => pushOnce(row.href)}
          className={`flex-row items-center gap-3 px-4 py-4 ${i ? 'border-t border-line' : ''}`}
        >
          <Ionicons name={row.icon} size={22} color={colors.primary} />
          <Text className="flex-1 text-base font-semibold text-ink">{t(row.label, { ns: row.ns })}</Text>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}
