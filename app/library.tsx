import { useMemo } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { Button } from '@/components/Button';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useCatalogIndex } from '@/hooks/useCatalogIndex';
import { useGetOrdersQuery } from '@/redux/slices/OrderSlice';
import { libraryEntries, type LibraryOrder } from '@/lib/library';
import { useFormatDate } from '@/lib/orders';
import { pushOnce } from '@/lib/navigation';
import { toBookCard, type BookCard } from '@/lib/thecoins/catalog';
import type { Lang } from '@/lib/thecoins/types';
import { useThemeColors } from '@/lib/theme';

type Row = { book: BookCard; boughtAt: string };

/** My Library (web `/profile/library`, `LibraryAndFavorites.tsx`): soft copies from owned orders. */
export default function LibraryScreen() {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation('dashboard');
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const signedIn = useIsSignedIn();
  const orders = useGetOrdersQuery({ limit: 100 }, { skip: signedIn !== true, refetchOnMountOrArgChange: true });
  const catalog = useCatalogIndex();

  const rows = useMemo<Row[]>(() => {
    const list = (orders.data?.orders ?? []) as unknown as LibraryOrder[];
    return libraryEntries(list).flatMap(({ productId, boughtAt }) => {
      const product = catalog.index.items.get(productId);
      return product ? [{ book: toBookCard(product, catalog.index, lang), boughtAt }] : [];
    });
  }, [orders.data, catalog.index, lang]);

  const loading = orders.isLoading || catalog.isLoading;
  const failed = orders.isError || catalog.isError;
  const retry = () => {
    orders.refetch();
    catalog.refetch();
  };

  return (
    <SignedInScreen title={t('library.title')}>
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : failed ? (
        <View className="flex-1 items-center justify-center gap-4 px-6">
          <Text className="text-center text-base text-muted">{t('common:loadFailed')}</Text>
          <Button title={t('common:retry')} onPress={retry} />
        </View>
      ) : rows.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Ionicons name="library-outline" size={64} color={colors.muted} />
          <Text className="text-center text-lg font-bold text-ink">{t('library.emptyTitle')}</Text>
          <Text className="text-center text-sm text-muted">{t('library.emptyText')}</Text>
          <Button title={t('library.browse')} onPress={() => pushOnce('/shop' as Href)} />
        </View>
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(row) => row.book.id}
          contentContainerStyle={{ padding: 16 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          refreshControl={<RefreshControl refreshing={orders.isFetching && !orders.isLoading} onRefresh={retry} tintColor={colors.primary} />}
          renderItem={({ item }) => <LibraryBook book={item.book} boughtAt={item.boughtAt} />}
        />
      )}
    </SignedInScreen>
  );
}

function LibraryBook({ book, boughtAt }: Row) {
  const { t } = useTranslation('dashboard');
  const { t: tHome } = useTranslation('home');
  const formatDate = useFormatDate();
  const open = () => pushOnce(`/shop/${book.id}` as Href);

  return (
    <View className="gap-4 rounded-2xl border border-line bg-surface p-4">
      <View className="flex-row gap-4">
        <Pressable onPress={open} accessibilityRole="link" accessibilityLabel={book.title}>
          <View className="h-[145px] w-[95px] overflow-hidden rounded-e-xl bg-background">
            {book.cover ? (
              <Image source={{ uri: book.cover }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} />
            ) : null}
          </View>
        </Pressable>
        <View className="min-w-0 flex-1 gap-2">
          {book.syllabus || book.edition ? (
            <View className="flex-row flex-wrap items-center gap-2">
              {book.syllabus ? <Text className="text-[10px] text-muted">{tHome('bookCard.syllabus', { code: book.syllabus })}</Text> : null}
              {book.syllabus && book.edition ? <Text className="text-[10px] text-muted">/</Text> : null}
              {book.edition ? (
                <View className="rounded-full bg-background px-3 py-1">
                  <Text className="text-[10px] text-muted">{tHome('bookCard.edition', { year: book.edition })}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
          <Pressable onPress={open} accessibilityRole="link">
            <Text numberOfLines={3} className="text-sm font-bold text-ink">
              {book.title}
            </Text>
          </Pressable>
          {book.teacher.name ? (
            <View className="flex-row items-center gap-2">
              {book.teacher.avatar ? (
                <Image source={{ uri: book.teacher.avatar }} style={{ width: 20, height: 20, borderRadius: 10 }} contentFit="cover" />
              ) : null}
              <Text numberOfLines={1} className="flex-1 text-xs text-muted">
                {tHome('bookCard.by', { name: book.teacher.name })}
              </Text>
            </View>
          ) : null}
          {boughtAt ? <Text className="text-[10px] text-muted">{t('library.bought', { date: formatDate(boughtAt) })}</Text> : null}
        </View>
      </View>
      <Text className="rounded-md bg-background p-3 text-xs text-ink">{t('library.appHint')}</Text>
    </View>
  );
}
