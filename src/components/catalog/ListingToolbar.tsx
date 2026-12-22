import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SORT_KEYS } from '@/lib/thecoins/listing';
import { useThemeColors } from '@/lib/theme';

type SortKey = (typeof SORT_KEYS)[number];

/** Title, "showing x–y of n", the sort chips and the filter button of a listing. */
export function ListingToolbar({
  title,
  total,
  from,
  to,
  sort,
  filtered,
  canFilter,
  onOpenFilters,
  onSort,
}: {
  title: string;
  total: number;
  from: number;
  to: number;
  sort: SortKey;
  filtered: boolean;
  canFilter: boolean;
  onOpenFilters: () => void;
  onSort: (key: SortKey) => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [sortOpen, setSortOpen] = useState(false);

  return (
    <>
      {title ? <Text className="text-2xl font-bold text-ink">{title}</Text> : null}

      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-sm text-muted">{total ? t('catalog.showing', { from, to, total }) : ''}</Text>
        <View className="flex-row gap-2">
          <Pressable onPress={() => setSortOpen((o) => !o)} accessibilityRole="button" className="flex-row items-center gap-1 rounded-full border border-line bg-surface px-3 py-2">
            <Ionicons name="swap-vertical" size={16} color={colors.ink} />
            <Text className="text-sm text-ink">{t(`catalog.sort.${sort}`)}</Text>
          </Pressable>
          {canFilter ? (
            <Pressable onPress={onOpenFilters} accessibilityRole="button" className="flex-row items-center gap-1 rounded-full border border-line bg-surface px-3 py-2">
              <Ionicons name="options-outline" size={16} color={colors.ink} />
              <Text className="text-sm text-ink">{t('catalog.filter')}</Text>
              {filtered ? <View className="h-2 w-2 rounded-full bg-primary" /> : null}
            </Pressable>
          ) : null}
        </View>
      </View>

      {sortOpen ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          {SORT_KEYS.map((k) => (
            <Pressable
              key={k}
              onPress={() => { setSortOpen(false); onSort(k); }}
              accessibilityRole="radio"
              accessibilityState={{ selected: k === sort }}
              className={`rounded-full border px-4 py-2 ${k === sort ? 'border-primary bg-primary' : 'border-line bg-surface'}`}
            >
              <Text className={k === sort ? 'font-semibold text-white' : 'text-ink'}>{t(`catalog.sort.${k}`)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </>
  );
}
