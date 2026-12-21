import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { type Href, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { StationeryCard } from '@/lib/thecoins/catalog';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { useAddItem } from './useAddItem';
import { money } from './format';

export function StationeryCardView({ item, width = 168 }: { item: StationeryCard; width?: number }) {
  const { t } = useTranslation();
  const { add, state } = useAddItem();
  const label = state === 'adding' ? t('common.adding') : state === 'added' ? t('common.added') : state === 'error' ? t('common.failedToAddToCart') : t('home.stationery.addToCart');
  return (
    <Pressable onPress={() => router.push(`/stationery/${item.id}` as Href)} style={{ width }} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <View className="aspect-square w-full bg-page">
        {item.image ? <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} /> : null}
      </View>
      <View className="gap-1 p-3">
        <View className="flex-row flex-wrap gap-1">
          {item.chips.slice(0, 2).map((c) => (
            <View key={c} className="rounded bg-page px-1.5 py-0.5"><Text className="text-[10px] text-muted" numberOfLines={1}>{c}</Text></View>
          ))}
        </View>
        <Text className="text-sm font-semibold text-ink" numberOfLines={2}>{item.name}</Text>
        {item.inStock ? <Text className="text-[11px] font-semibold text-secondary">{t('home.stationery.inStock')}</Text> : null}
        <Text className="text-base font-bold text-ink">{t('home.stationery.price', { amount: money(item.price) })}</Text>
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
