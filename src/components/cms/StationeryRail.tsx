import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import type { StationeryCard } from '@/lib/thecoins/catalog';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { useAddItem } from './useAddItem';
import { money } from './format';
import { FavoriteButton } from '@/components/FavoriteButton';

export function StationeryCardView({ item, width = 168 }: { item: StationeryCard; width?: number }) {
  const { t } = useTranslation();
  const { add, state } = useAddItem();
  const label = state === 'adding' ? t('common.adding') : state === 'added' ? t('common.added') : state === 'error' ? t('common.failedToAddToCart') : t('home.stationery.addToCart');
  return (
    <Pressable onPress={() => pushOnce(`/stationery/${item.id}` as Href)} style={{ width }} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <View className="aspect-[3/4] w-full bg-page p-2">
        {item.image ? <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} /> : null}
        <FavoriteButton
          productId={item.id}
          addLabel={t('home.stationery.addFavorite')}
          removeLabel={t('home.stationery.removeFavorite')}
          className="absolute end-2 top-2"
        />
      </View>
      {/* Same fixed-height rows as BookCardView, so book and stationery cards match in height. */}
      <View className="gap-1 p-3">
        <View className="h-4 flex-row gap-1 overflow-hidden">
          {item.chips.slice(0, 2).map((c) => (
            <View key={c} className="shrink rounded bg-page px-1.5"><Text className="text-[10px] text-muted" numberOfLines={1}>{c}</Text></View>
          ))}
        </View>
        <Text className="h-10 text-sm font-semibold text-ink" numberOfLines={2}>{item.name}</Text>
        <Text className="h-5 text-[11px] font-semibold text-secondary" numberOfLines={1}>{item.inStock ? t('home.stationery.inStock') : ''}</Text>
        <View className="h-4" />
        <Text className="h-6 text-base font-bold text-ink" numberOfLines={1}>{t('home.stationery.price', { amount: money(item.price) })}</Text>
        <Pressable
          accessibilityRole="button"
          disabled={!item.inStock || state === 'adding'}
          onPress={() => add([{ product_id: item.id }])}
          className={!item.inStock ? 'mt-1 items-center rounded-full bg-line py-2' : state === 'added' ? 'mt-1 items-center rounded-full bg-secondary py-2' : 'mt-1 items-center rounded-full bg-primary py-2'}
        >
          <Text className="text-xs font-semibold text-white" numberOfLines={1}>{label}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

export function StationeryRail({ heading, items }: { heading?: SectionHeading; items: StationeryCard[] }) {
  if (!items.length) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={heading} />
      <FlatList
        horizontal
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <StationeryCardView item={item} />}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}
