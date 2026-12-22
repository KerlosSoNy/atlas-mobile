import { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, RefreshControl, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { OrderTracker } from '@/components/dashboard/OrderTracker';
import { OrderStatusBadge } from '@/components/dashboard/OrderStatusBadge';
import { Button } from '@/components/Button';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useGetOrdersQuery } from '@/redux/slices/OrderSlice';
import { formatMoney, orderGroup, orderStep, useFormatDate, type OrderView } from '@/lib/orders';
import { useThemeColors } from '@/lib/theme';

type Tab = 'all' | 'completed' | 'shipping';
const TABS: Tab[] = ['all', 'completed', 'shipping'];

/** Order history (web `/profile/orders`, `OrderHistory.tsx`). */
export default function OrdersScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const signedIn = useIsSignedIn();
  const [tab, setTab] = useState<Tab>('all');
  const { data, isLoading, isError, isFetching, refetch } = useGetOrdersQuery(
    { limit: 50 },
    { skip: signedIn !== true, refetchOnMountOrArgChange: true },
  );

  const orders = useMemo(() => (data?.orders ?? []) as unknown as OrderView[], [data]);
  const counts = useMemo(
    () => ({
      all: orders.length,
      completed: orders.filter((o) => orderGroup(o.status) === 'completed').length,
      shipping: orders.filter((o) => orderGroup(o.status) === 'shipping').length,
    }),
    [orders],
  );
  const shown = tab === 'all' ? orders : orders.filter((o) => orderGroup(o.status) === tab);

  return (
    <SignedInScreen title={t('orders.title')}>
      <View className="flex-row gap-2 px-4 pb-3">
        {TABS.map((key) => {
          const active = key === tab;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(key)}
              className={`rounded-full border px-3 py-1.5 ${active ? 'border-primary bg-primary' : 'border-line bg-background'}`}
            >
              <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-ink'}`}>
                {t(`orders.tabs.${key}`, { count: counts[key] })}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text className="px-4 pb-2 text-xs text-muted">{t('orders.recentFirst')}</Text>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <StateMessage icon="alert-circle-outline" title={t('orders.errorTitle')} text={t('orders.errorText')} />
      ) : (
        <FlashList
          data={shown}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => void refetch()} tintColor={colors.primary} />}
          renderItem={({ item }) => <OrderCard order={item} />}
          ListEmptyComponent={<EmptyOrders />}
        />
      )}
    </SignedInScreen>
  );
}

function OrderCard({ order }: { order: OrderView }) {
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const items = order.items ?? [];
  const step = orderStep(order.status);
  const group = orderGroup(order.status);
  const qty = items.reduce((sum, i) => sum + (i.quantity ?? 0), 0);
  const invoice = order.receipt_url || order.receipt_html_url;
  const statusText = step === 1 ? t('orders.statusLine.preparing') : t(`orders.statusLine.${group}`);

  return (
    <View className="rounded-xl border border-line bg-background p-4">
      <View className="flex-row items-start justify-between gap-2 border-b border-line pb-3">
        <View className="flex-1">
          <Text className="text-base font-bold text-ink">{t('orders.orderNumber', { number: order.order_number || order.id })}</Text>
          <Text className="mt-0.5 text-xs text-muted">{t('orders.placed', { date: formatDate(order.created_at) })}</Text>
        </View>
        <OrderStatusBadge order={order} />
      </View>

      <View className="mt-3 flex-row gap-3">
        {items.slice(0, 2).map((item) => (
          <View key={item.id} className="overflow-hidden rounded-md border border-line bg-surface">
            <Image
              source={item.image_url ? { uri: item.image_url } : undefined}
              style={{ width: 57, height: 88 }}
              contentFit="cover"
            />
          </View>
        ))}
        <View className="flex-1 justify-center">
          <Text className="text-sm font-semibold text-ink" numberOfLines={2}>
            {items.length ? items.map((i) => i.name).join(' + ') : t('orders.noItems')}
          </Text>
          <Text className="mt-1 text-xs text-muted">
            {t('orders.itemsCount', { count: items.length })} · {t('orders.qty', { count: qty })}
          </Text>
          <Text className={`mt-1 text-xs font-medium ${group === 'completed' ? 'text-green' : 'text-muted'}`}>{statusText}</Text>
        </View>
      </View>

      <OrderTracker step={step} />

      <View className="mt-4 flex-row items-center justify-between">
        <Text className="text-sm text-muted">{t('orders.total')}</Text>
        <Text className="text-base font-bold text-ink">{t('orders.price', { amount: formatMoney(order.total) })}</Text>
      </View>

      <View className="mt-3 flex-row gap-2">
        <Pressable
          accessibilityRole="link"
          disabled={!invoice}
          onPress={() => invoice && Linking.openURL(invoice)}
          className={`flex-1 items-center justify-center rounded-lg border px-3 py-2.5 ${invoice ? 'border-line bg-background' : 'border-line bg-surface'}`}
        >
          <Text className={`text-center text-sm font-semibold ${invoice ? 'text-ink' : 'text-muted'}`} numberOfLines={1}>
            {invoice ? t('orders.invoice') : t('orders.noInvoice')}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => pushOnce(`/orders/${order.id}` as Href)}
          className="flex-1 items-center justify-center rounded-lg bg-primary px-3 py-2.5"
        >
          <Text className="text-sm font-semibold text-white">{t('orders.viewOrder')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function EmptyOrders() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  return (
    <View className="items-center px-4 py-16">
      <Ionicons name="receipt-outline" size={56} color={colors.muted} />
      <Text className="mt-4 text-lg font-bold text-ink">{t('orders.emptyTitle')}</Text>
      <Text className="mb-6 mt-1 text-center text-sm text-muted">{t('orders.emptyText')}</Text>
      <Button title={t('orders.startShopping')} onPress={() => pushOnce('/shop' as Href)} />
    </View>
  );
}

function StateMessage({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-1 items-center justify-center px-4">
      <Ionicons name={icon} size={56} color={colors.muted} />
      <Text className="mt-4 text-center text-lg font-bold text-ink">{title}</Text>
      <Text className="mt-1 text-center text-sm text-muted">{text}</Text>
    </View>
  );
}
