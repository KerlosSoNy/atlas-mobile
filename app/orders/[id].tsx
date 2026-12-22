import { useMemo } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useGetOrdersQuery, useTrackOrderQuery } from '@/redux/slices/OrderSlice';
import { ORDER_STEPS, formatMoney, orderStep, useFormatDate, type OrderItemView, type OrderView } from '@/lib/orders';
import { useThemeColors } from '@/lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;
const STEP_ICONS: Record<(typeof ORDER_STEPS)[number], IconName> = {
  confirmed: 'checkmark',
  shipping: 'book-outline',
  outForDelivery: 'bus-outline',
  delivered: 'home-outline',
};

/** Order details (web order dialog in `dashboard/orders.tsx`). */
export default function OrderDetailScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { id } = useLocalSearchParams<{ id: string }>();
  const signedIn = useIsSignedIn();

  // The list is usually cached already; fall back to fetching the one order.
  const list = useGetOrdersQuery({ limit: 50 }, { skip: signedIn !== true });
  const fromList = useMemo(
    () => ((list.data?.orders ?? []) as unknown as OrderView[]).find((o) => o.id === id),
    [list.data, id],
  );
  const single = useTrackOrderQuery(id ?? '', {
    skip: signedIn !== true || !id || list.isLoading || !!fromList,
  });
  const order = fromList ?? ((single.data?.orders?.[0] as unknown as OrderView | undefined) ?? undefined);
  const loading = list.isLoading || single.isLoading;

  return (
    <SignedInScreen title={t('orders.title')}>
      {order ? (
        <OrderDetail order={order} />
      ) : loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="receipt-outline" size={40} color={colors.muted} />
          <Text className="mt-3 text-center text-base font-bold text-ink">{t('orders.errorTitle')}</Text>
          <Text className="mt-1 text-center text-sm text-muted">{t('orders.errorText')}</Text>
        </View>
      )}
    </SignedInScreen>
  );
}

function OrderDetail({ order }: { order: OrderView }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const step = orderStep(order.status);
  const items = order.items ?? [];
  const method = order.payment_method ?? '';
  const methodLabel = method ? t(`orders.payment.${method}`, { defaultValue: method }) : '';
  const receipt = order.receipt_url || order.receipt_html_url;

  return (
    <ScrollView contentContainerClassName="px-4 pb-10 pt-2">
      {/* Header */}
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-green-soft">
          <Ionicons name="checkmark" size={24} color={colors.green} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-ink">
            {t('orders.orderId', { number: order.order_number || order.id.slice(0, 8) })}
          </Text>
          <Text className="mt-0.5 text-xs text-muted">
            {formatDate(order.created_at, {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <OrderStatusBadge order={order} />
      </View>

      {/* Progress */}
      {step > 0 ? (
        <View className="mt-5 flex-row gap-2 rounded-2xl border border-line bg-background p-3">
          {ORDER_STEPS.map((key, i) => {
            const reached = i < step;
            const first = i === 0;
            return (
              <View key={key} className="flex-1 items-center">
                <View className={`h-1 w-full rounded-full ${reached ? 'bg-primary' : 'bg-line'}`} />
                <View
                  className={`mt-3 h-9 w-9 items-center justify-center rounded-full ${
                    first && reached ? 'bg-primary' : reached ? 'bg-red-soft' : 'bg-page'
                  }`}
                >
                  <Ionicons
                    name={STEP_ICONS[key]}
                    size={18}
                    color={first && reached ? colors.onPrimary : reached ? colors.primary : colors.muted}
                  />
                </View>
                <Text
                  className={`mt-2 text-center text-xs font-semibold ${reached ? 'text-ink' : 'text-muted'}`}
                  numberOfLines={2}
                >
                  {t(`orders.tracker.${key}.label`)}
                </Text>
                <Text className="mt-0.5 text-center text-[11px] text-muted">{t(`orders.tracker.${key}.time`)}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* Items */}
      <View className="mt-6 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Ionicons name="bus-outline" size={18} color={colors.ink} />
          <Text className="text-base font-bold text-ink">{t('orders.itemsTitle')}</Text>
        </View>
        <Text className="text-sm text-muted">{t('orders.itemsCount', { count: items.length })}</Text>
      </View>
      <View className="mt-3 gap-3">
        {items.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </View>

      {/* Payment */}
      {methodLabel ? (
        <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-page p-4">
          <View className="flex-row items-center gap-2">
            <Ionicons name="card-outline" size={18} color={colors.ink} />
            <Text className="text-sm text-ink">{t('orders.info.payment')}</Text>
          </View>
          <Text className="text-sm font-semibold text-ink">{methodLabel}</Text>
        </View>
      ) : null}

      {/* Total */}
      <View className="mt-4 flex-row items-center justify-between px-1">
        <Text className="text-base font-bold text-ink">{t('orders.total')}</Text>
        <Text className="text-base font-bold text-ink">
          {t('orders.price', { amount: formatMoney(order.total) })}
        </Text>
      </View>

      {receipt ? (
        <Pressable
          onPress={() => Linking.openURL(receipt)}
          className="mt-5 h-11 flex-row items-center justify-center gap-2 rounded-xl border border-line bg-background active:opacity-80"
        >
          <Ionicons name="document-text-outline" size={18} color={colors.ink} />
          <Text className="text-sm font-semibold text-ink">{t('orders.invoice')}</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

function ItemRow({ item }: { item: OrderItemView }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const price = item.total_price ?? item.unit_price * item.quantity;
  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-page p-3">
      <View className="overflow-hidden rounded-lg bg-background">
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={{ width: 57, height: 80 }} contentFit="contain" />
        ) : (
          <View style={{ width: 57, height: 80 }} className="items-center justify-center">
            <Ionicons name="book-outline" size={22} color={colors.muted} />
          </View>
        )}
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-ink" numberOfLines={2}>
          {item.name}
        </Text>
        <Text className="mt-1 text-xs text-muted">{t('orders.qty', { count: item.quantity })}</Text>
        <Text className="mt-1 text-sm font-bold text-primary">
          {t('orders.price', { amount: formatMoney(price) })}
        </Text>
      </View>
    </View>
  );
}
