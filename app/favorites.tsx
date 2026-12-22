import { useMemo } from 'react';
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { BackHeader } from '@/components/BackHeader';
import { SignInGate } from '@/components/auth/SignInGate';
import { BookCardView } from '@/components/cms/BookRail';
import { StationeryCardView } from '@/components/cms/StationeryRail';
import { useCatalogIndex } from '@/hooks/useCatalogIndex';
import { useFavorites } from '@/hooks/useFavorites';
import { pushOnce } from '@/lib/navigation';
import { isBook, toBookCard, toStationeryCard } from '@/lib/thecoins/catalog';
import type { Lang, TcProduct } from '@/lib/thecoins/types';
import { useThemeColors } from '@/lib/theme';

const PAD = 16;
const GAP = 12;

/** Port of the web dashboard `Favorites()`: the saved products as a 2-column grid of book and stationery cards. */
function FavoritesList() {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation('dashboard');
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - PAD * 2 - GAP) / 2);
  const favorites = useFavorites();
  const catalog = useCatalogIndex();

  // Like the web /api/catalog/cards: keep the saved order and skip ids the store no longer has.
  const products = useMemo(
    () => favorites.ids.map((id) => catalog.index.items.get(id)).filter((p): p is TcProduct => !!p),
    [favorites.ids, catalog.index],
  );

  if (favorites.isLoading || (favorites.ids.length > 0 && catalog.isLoading)) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (favorites.ids.length > 0 && catalog.isError) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Text className="text-center text-muted">{t('common:loadFailed')}</Text>
        <Pressable onPress={catalog.refetch} accessibilityRole="button" className="rounded-full bg-primary px-6 py-3">
          <Text className="font-semibold text-white">{t('common:retry')}</Text>
        </Pressable>
      </View>
    );
  }

  if (!products.length) {
    return (
      <View className="flex-1 items-center justify-center gap-3 p-6">
        <Ionicons name="heart-outline" size={40} color={colors.primary} />
        <Text className="text-center text-lg font-bold text-ink">{t('favorites.emptyTitle')}</Text>
        <Text className="text-center text-sm text-muted">{t('favorites.emptyText')}</Text>
        <Pressable onPress={() => pushOnce('/shop' as Href)} accessibilityRole="button" className="mt-2 rounded-full bg-primary px-6 py-3">
          <Text className="font-semibold text-white">{t('favorites.browse')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlashList
      data={products}
      keyExtractor={(p) => p.id}
      numColumns={2}
      contentContainerStyle={{ padding: PAD }}
      renderItem={({ item, index }) => (
        <View style={{ width: cardWidth, marginStart: index % 2 ? GAP / 2 : 0, marginEnd: index % 2 ? 0 : GAP / 2, marginBottom: GAP }}>
          {isBook(item, catalog.index) ? (
            <BookCardView book={toBookCard(item, catalog.index, lang)} width={cardWidth} />
          ) : (
            <StationeryCardView item={toStationeryCard(item, catalog.index, lang)} width={cardWidth} />
          )}
        </View>
      )}
    />
  );
}

/** Opened from the profile menu. Sign-in required, like the web dashboard. */
export default function FavoritesScreen() {
  const { t } = useTranslation('dashboard');

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <BackHeader title={t('favorites.title')} />
      <SignInGate>
        <FavoritesList />
      </SignInGate>
    </SafeAreaView>
  );
}
