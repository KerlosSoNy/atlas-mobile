import { I18nManager, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

type Row = { key: 'favourites' | 'library'; icon: keyof typeof Ionicons.glyphMap; href: Href };

const ROWS: Row[] = [
  { key: 'favourites', icon: 'heart-outline', href: '/favorites' as Href },
  { key: 'library', icon: 'book-outline', href: '/library' as Href },
];

/** Profile menu: Favourites and My library (they were tabs before). */
export function ProfileMenu() {
  const { t } = useTranslation('nav');
  const router = useRouter();

  return (
    <View className="overflow-hidden rounded-2xl border border-line bg-white">
      {ROWS.map((row, i) => (
        <Pressable
          key={row.key}
          accessibilityRole="button"
          onPress={() => router.push(row.href)}
          className={`flex-row items-center gap-3 px-4 py-4 ${i ? 'border-t border-line' : ''}`}
        >
          <Ionicons name={row.icon} size={22} color="#D7141A" />
          <Text className="flex-1 text-base font-semibold text-ink">{t(row.key)}</Text>
          <Ionicons name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color="#747982" />
        </Pressable>
      ))}
    </View>
  );
}
