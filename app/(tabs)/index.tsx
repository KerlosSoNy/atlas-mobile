import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CartButton } from '@/components/cart/CartButton';
import { CmsScreen } from '@/components/cms/CmsScreen';
import { pushOnce } from '@/lib/navigation';
import { useThemeColors } from '@/lib/theme';

/** Home tab: renders the CMS "home" page (no hard-coded store content). */
export default function HomeScreen() {
  const { t } = useTranslation('nav');
  const colors = useThemeColors();

  // Search is no longer a tab, so Home opens it from this icon.
  const header = (
    <View className="flex-row justify-end px-4 pb-1 pt-2">
      <Pressable
        onPress={() => pushOnce('/search' as Href)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('search.title')}
        className="h-10 w-10 items-center justify-center rounded-full border border-line bg-surface"
      >
        <Ionicons name="search" size={20} color={colors.ink} />
      </Pressable>
    </View>
  );

  return (
    <View className="flex-1">
      <CmsScreen slug="home" header={header} />
      {/* Floating cart button: stays in place while the page scrolls. */}
      <View className="absolute bottom-4 end-4 rounded-full border border-line bg-surface shadow-lg">
        <CartButton />
      </View>
    </View>
  );
}
