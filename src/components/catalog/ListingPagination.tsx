import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';

/** Previous / "page / pages" / next. `onPage(undefined)` means page 1, which the URL leaves out. */
export function ListingPagination({
  page,
  totalPages,
  rtl,
  onPage,
}: {
  page: number;
  totalPages: number;
  rtl: boolean;
  onPage: (page: string | undefined) => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (totalPages <= 1) return null;

  return (
    <View className="flex-row items-center justify-center gap-4" accessibilityLabel={t('catalog.pagination')}>
      <Pressable
        disabled={page <= 1}
        onPress={() => onPage(page - 1 > 1 ? String(page - 1) : undefined)}
        accessibilityRole="button"
        accessibilityLabel={t('catalog.previous')}
        className={`h-10 w-10 items-center justify-center rounded-full border border-line bg-surface ${page <= 1 ? 'opacity-40' : ''}`}
      >
        <Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={18} color={colors.ink} />
      </Pressable>
      <Text className="text-ink">
        {page} / {totalPages}
      </Text>
      <Pressable
        disabled={page >= totalPages}
        onPress={() => onPage(String(page + 1))}
        accessibilityRole="button"
        accessibilityLabel={t('catalog.next')}
        className={`h-10 w-10 items-center justify-center rounded-full border border-line bg-surface ${page >= totalPages ? 'opacity-40' : ''}`}
      >
        <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.ink} />
      </Pressable>
    </View>
  );
}
