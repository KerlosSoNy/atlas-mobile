import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { type Href, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { BookCard as Book } from '@/lib/thecoins/catalog';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { useAddItem } from './useAddItem';
import { money } from './format';

export function BookCardView({ book, badge, width = 168 }: { book: Book; badge?: 'new'; width?: number }) {
  const { t } = useTranslation();
  const { add, state } = useAddItem();
  const first = book.buy[0];
  const price = first?.price ?? book.price;
  const label =
    state === 'adding' ? t('common.adding') : state === 'added' ? t('common.added') : state === 'error' ? t('common.failedToAddToCart') : t('home.bookCard.addToCart');

  return (
    <Pressable
      onPress={() => router.push(`/shop/${book.id}` as Href)}
      className="overflow-hidden rounded-2xl border border-line bg-surface"
      style={{ width }}
    >
      <View className="aspect-[3/4] w-full bg-page">
        {book.cover ? <Image source={{ uri: book.cover }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} /> : null}
        {badge === 'new' ? (
          <View className="absolute start-2 top-2 rounded-full bg-primary px-2 py-0.5">
            <Text className="text-[10px] font-bold text-white">{t('home.bookCard.new')}</Text>
          </View>
        ) : null}
      </View>
      <View className="gap-1 p-3">
        {book.boardLabel ? <Text className="text-[11px] text-muted" numberOfLines={1}>{[book.boardLabel, book.level].filter(Boolean).join(' · ')}</Text> : null}
        <Text className="text-sm font-semibold text-ink" numberOfLines={2}>{book.title}</Text>
        <View className="flex-row flex-wrap gap-1">
          {book.formats.map((f) => (
            <View key={f} className={f === 'soft' ? 'rounded bg-soft-copy-bg px-1.5 py-0.5' : 'rounded bg-hard-copy-bg px-1.5 py-0.5'}>
              <Text className={f === 'soft' ? 'text-[10px] font-semibold text-soft-copy' : 'text-[10px] font-semibold text-hard-copy'}>
                {f === 'soft' ? t('home.bookCard.softCopy') : t('home.bookCard.hardCopy')}
              </Text>
            </View>
          ))}
        </View>
        {book.teacher.name ? <Text className="text-[11px] text-muted" numberOfLines={1}>{t('home.bookCard.by', { name: book.teacher.name })}</Text> : null}
        <Text className="text-base font-bold text-ink">{t('home.bookCard.price', { amount: money(price) })}</Text>
        <Pressable
          accessibilityRole="button"
          disabled={state === 'adding'}
          onPress={() => add([{ product_id: book.id, modifiers: first?.modifiers, variations: first?.variations }])}
          className={state === 'added' ? 'mt-1 items-center rounded-full bg-secondary py-2' : 'mt-1 items-center rounded-full bg-primary py-2'}
        >
          <Text className="text-xs font-semibold text-white" numberOfLines={1}>{label}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

/** A horizontal rail of book cards (Best sellers, New arrivals, Editions). */
export function BookRail({ heading, books, badge }: { heading?: SectionHeading; books: Book[]; badge?: 'new' }) {
  if (!books.length) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={heading} />
      <FlatList
        horizontal
        data={books}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => <BookCardView book={item} badge={badge} />}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}
