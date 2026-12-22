import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useGetCartQuery } from '@/redux/slices/CartSlice';
import { bookCount } from '@/lib/cart';
import { pushOnce } from '@/lib/navigation';
import { useThemeColors } from '@/lib/theme';

/** Bag icon with the cart count; opens the cart screen. */
export function CartButton() {
  const colors = useThemeColors();
  const { t } = useTranslation('nav');
  const { data } = useGetCartQuery();
  const count = data?.items ? bookCount(data.items) : 0;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('cart')} onPress={() => pushOnce('/cart' as Href)} hitSlop={8} className="h-10 w-10 items-center justify-center rounded-full bg-surface">
      <Ionicons name="bag-outline" size={20} color={colors.ink} />
      {count > 0 ? (
        <View className="absolute -end-1 -top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1">
          <Text className="text-center text-[10px] font-bold leading-[12px] text-white" style={{ includeFontPadding: false }}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
