import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useGetCategoryProductsQuery } from '@/redux/slices/CatalogSlice';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { openLink } from './openLink';

export type CategoryTile = { id: string; name: string; href: string; subjects: number };

// Design palette (not content): cycles through the brand front colours.
const PALETTE = ['#D7141A', '#175CD3', '#02AF66', '#E3C205', '#1D2939', '#ACB1B9'];

function Tile({ tile, color }: { tile: CategoryTile; color: string }) {
  const { t } = useTranslation();
  const { data } = useGetCategoryProductsQuery({ category_id: tile.id, per_page: 1 });
  const books = data?.pagination?.products_count;
  return (
    <Pressable onPress={() => openLink(tile.href)} className="w-[48%] overflow-hidden rounded-2xl p-4" style={{ backgroundColor: color, minHeight: 120 }}>
      <Ionicons name="folder-open" size={22} color="rgba(255,255,255,0.9)" />
      <Text className="mt-3 text-base font-bold text-white" numberOfLines={2}>{tile.name}</Text>
      <View className="mt-1 flex-row flex-wrap gap-x-2">
        {books != null ? <Text className="text-xs text-white/85">{t('home.categories.books', { count: books })}</Text> : null}
        {tile.subjects > 0 ? <Text className="text-xs text-white/85">{t('home.categories.subjects', { count: tile.subjects })}</Text> : null}
      </View>
    </Pressable>
  );
}

export function CategoriesGrid({ heading, tiles }: { heading?: SectionHeading; tiles: CategoryTile[] }) {
  const { t } = useTranslation();
  if (!tiles.length) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={heading} fallbackTitle={t('home.categories.title')} />
      <View className="flex-row flex-wrap justify-between gap-y-3 px-4">
        {tiles.slice(0, 8).map((tile, i) => <Tile key={tile.id} tile={tile} color={PALETTE[i % PALETTE.length]} />)}
      </View>
    </View>
  );
}
