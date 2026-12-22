import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

/** No products: with filters on, offer to clear them. */
export function ListingEmpty({ filtered, total, onClear }: { filtered: boolean; total: number; onClear: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-3 py-16">
      <Text className="text-lg font-bold text-ink">{filtered || total ? t('catalog.emptyTitle') : t('catalog.emptyYet')}</Text>
      {filtered ? (
        <>
          <Text className="text-center text-muted">{t('catalog.emptyText')}</Text>
          <Pressable onPress={onClear} accessibilityRole="button" className="rounded-full bg-primary px-6 py-3">
            <Text className="font-semibold text-white">{t('catalog.clear')}</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}
