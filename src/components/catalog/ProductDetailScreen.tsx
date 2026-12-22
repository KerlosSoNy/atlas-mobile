import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { CartButton } from '@/components/cart/CartButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useGetMenuItemQuery } from '@/redux/slices/CatalogSlice';
import { localized } from '@/lib/thecoins/catalog';
import { plain } from '@/lib/thecoins/cms';
import type { Lang } from '@/lib/thecoins/types';
import { useAddItem } from '@/components/cms/useAddItem';
import { money } from '@/components/cms/format';
import { FavoriteButton } from '@/components/FavoriteButton';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

/** Product page for /shop/[id] and /stationery/[id], like the web's TcProductPage (basic version). */
export function ProductDetailScreen({ id }: { id: string }) {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const { t, i18n } = useTranslation();
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const { data: product, isLoading, isError, refetch } = useGetMenuItemQuery(id, { skip: !id });
  const { add, state } = useAddItem();

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const inStock = !!product?.is_available;
  const label =
    state === 'adding' ? t('common.adding') : state === 'added' ? t('common.added') : state === 'error' ? t('common.failedToAddToCart') : t('product.buy.addToCart');

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="flex-row items-center px-4 py-2">
        <Pressable accessibilityRole="button" accessibilityLabel={t('nav.back')} onPress={back} hitSlop={8} className="h-10 w-10 items-center justify-center rounded-full bg-surface">
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
        </Pressable>
        <View className="flex-1" />
        <CartButton />
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center"><ActivityIndicator color={colors.primary} /></View>
      ) : isError || !product ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-center text-base text-muted">{t('common.loadFailed')}</Text>
          <Pressable onPress={refetch} className="rounded-full bg-primary px-5 py-2">
            <Text className="font-semibold text-white">{t('common.retry')}</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerClassName="pb-6">
            <View className="mx-4 aspect-[3/4] overflow-hidden rounded-2xl border border-line bg-surface p-6">
              {product.image_url ? (
                <Image source={{ uri: product.image_url }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} />
              ) : null}
              <FavoriteButton
                productId={product.id}
                addLabel={t('product.gallery.addFavourite')}
                removeLabel={t('product.gallery.removeFavourite')}
                className="absolute end-4 top-4"
                size={22}
              />
            </View>
            <View className="gap-2 px-4 pt-4">
              <Text className="text-xl font-bold text-ink">{localized(product.name, product.translations, lang)}</Text>
              <Text className={inStock ? 'text-sm font-semibold text-secondary' : 'text-sm font-semibold text-muted'}>
                {inStock ? t('product.tags.inStock') : t('product.tags.outOfStock')}
              </Text>
              <View className="flex-row items-baseline gap-2">
                <Text className="text-2xl font-bold text-ink">{t('product.buy.price', { amount: money(product.price) })}</Text>
                {product.compare_at_price && product.compare_at_price > product.price ? (
                  <Text className="text-base text-muted line-through">{t('product.buy.price', { amount: money(product.compare_at_price) })}</Text>
                ) : null}
              </View>
              {product.sku ? <Text className="text-xs text-muted">{t('product.sku', { code: product.sku })}</Text> : null}
              {plain(product.description) ? <Text className="pt-2 text-base leading-6 text-ink">{plain(product.description)}</Text> : null}
            </View>
          </ScrollView>
          <SafeAreaView edges={['bottom']} className="border-t border-line bg-surface px-4 pt-3">
            <Pressable
              accessibilityRole="button"
              disabled={!inStock || state === 'adding'}
              onPress={() => add([{ product_id: product.id }])}
              className={!inStock ? 'mb-3 items-center rounded-full bg-line py-3' : state === 'added' ? 'mb-3 items-center rounded-full bg-secondary py-3' : 'mb-3 items-center rounded-full bg-primary py-3'}
            >
              <Text className="text-base font-semibold text-white">{inStock ? label : t('product.tags.outOfStock')}</Text>
            </Pressable>
          </SafeAreaView>
        </>
      )}
    </SafeAreaView>
  );
}
