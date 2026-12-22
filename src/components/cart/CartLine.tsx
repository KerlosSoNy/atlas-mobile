import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useRemoveItemMutation, useUpdateCartMutation, type CartItem } from '@/redux/slices/CartSlice';
import { displayName, type CopyType } from '@/lib/copyType';
import { cartLineTotal, formatMoney } from '@/lib/cart';
import { useThemeColors } from '@/lib/theme';

/** One cart line: cover, title, copy type, quantity stepper and price (web CartLine). */
export function CartLine({ line, type }: { line: CartItem; type: CopyType }) {
  const colors = useThemeColors();
  const { t } = useTranslation('nav', { keyPrefix: 'cartDrawer' });
  const [updateCart, { isLoading: updating }] = useUpdateCartMutation();
  const [removeItem, { isLoading: removing }] = useRemoveItemMutation();
  const [error, setError] = useState<string | null>(null);
  const name = displayName(line.name);
  const busy = updating || removing;

  const setQty = async (quantity: number) => {
    setError(null);
    try {
      await updateCart({ product_id: line.id, quantity }).unwrap();
    } catch {
      setError(t('updateFailed'));
    }
  };
  const remove = async () => {
    setError(null);
    try {
      await removeItem(line.id).unwrap();
    } catch {
      setError(t('removeFailed'));
    }
  };

  return (
    <View className="flex-row gap-3 border-b border-line py-3">
      <View className="h-24 w-[72px] overflow-hidden rounded-lg bg-surface">
        {line.image_url ? (
          <Image source={{ uri: line.image_url }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Ionicons name="book-outline" size={28} color={colors.muted} />
          </View>
        )}
      </View>

      <View className="flex-1 gap-1">
        <View className="flex-row items-start gap-2">
          <Text numberOfLines={2} className="flex-1 text-sm font-semibold text-ink">{name}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('remove', { name })} onPress={remove} disabled={busy} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={colors.muted} />
          </Pressable>
        </View>
        <Text className="text-xs text-muted">{t(`typeLabel.${type}`)} - {line.quantity}</Text>

        <View className="mt-auto flex-row items-center justify-between">
          <View className="flex-row items-center rounded-full border border-line">
            <Pressable accessibilityRole="button" accessibilityLabel={t('decrease')} onPress={() => setQty(line.quantity - 1)} disabled={busy || line.quantity <= 1} className="h-8 w-8 items-center justify-center">
              <Ionicons name="remove" size={16} color={line.quantity <= 1 ? colors.line : colors.ink} />
            </Pressable>
            <View className="w-8 items-center">
              {busy ? <ActivityIndicator size="small" color={colors.primary} /> : <Text className="text-sm font-semibold text-ink">{line.quantity}</Text>}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={t('increase')} onPress={() => setQty(line.quantity + 1)} disabled={busy} className="h-8 w-8 items-center justify-center">
              <Ionicons name="add" size={16} color={colors.ink} />
            </Pressable>
          </View>
          <Text className="text-sm font-bold text-primary">{t('price', { amount: formatMoney(cartLineTotal(line)) })}</Text>
        </View>
        {error ? <Text className="text-xs text-primary">{error}</Text> : null}
      </View>
    </View>
  );
}
