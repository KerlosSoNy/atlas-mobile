import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import { bookCount, formatMoney, type CartSplit } from '@/lib/cart';
import { CartLine } from './CartLine';
import { useThemeColors } from '@/lib/theme';

/** One cart (soft or hard): header, lines, totals and its own checkout (web CartGroup). */
export function CartGroup({ group, alone }: { group: CartSplit; alone: boolean }) {
  const colors = useThemeColors();
  const { t } = useTranslation('nav', { keyPrefix: 'cartDrawer' });
  const [open, setOpen] = useState(true);
  const typeLabel = t(`typeLabel.${group.type}`);
  const fee = group.deliveryFee === null ? t('atCheckout') : group.deliveryFee === 0 ? t('free') : t('price', { amount: formatMoney(group.deliveryFee) });

  return (
    <View className="rounded-2xl border border-line bg-background p-4">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((v) => !v)} className="flex-row items-center gap-2">
        <Ionicons name={group.type === 'soft' ? 'flash-outline' : 'car-outline'} size={20} color={colors.primary} />
        <Text className="flex-1 text-base font-bold text-ink">{t(`${group.type}.title`)}</Text>
        <Text className="text-sm text-muted">{t('count', { count: bookCount(group.lines) })}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>

      {open ? (
        <>
          <View className="mt-2">
            {group.lines.map((line) => <CartLine key={line.id} line={line} type={group.type} />)}
          </View>
          <View className="mt-3 gap-2">
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">{t('subtotal')}</Text>
              <Text className="text-sm font-semibold text-ink">{t('price', { amount: formatMoney(group.subtotal) })}</Text>
            </View>
            {group.type === 'hard' ? (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">{t('deliveryFees')}</Text>
                <Text className="text-sm font-semibold text-ink">{fee}</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => pushOnce((alone ? '/check-out' : `/check-out?type=${group.type}`) as Href)}
        className="mt-4 items-center rounded-full bg-ink py-3"
      >
        <Text className="font-semibold text-background">({typeLabel}) {t('checkout', { amount: formatMoney(group.total) })}</Text>
      </Pressable>
    </View>
  );
}
