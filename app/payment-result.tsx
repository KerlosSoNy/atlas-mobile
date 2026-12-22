import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useTrackOrderQuery } from '@/redux/slices/OrderSlice';
import { formatMoney } from '@/lib/cart';
import { Button } from '@/components/Button';
import { useThemeColors } from '@/lib/theme';
import { usePendingCart } from '@/hooks/usePendingCart';

/** How long the screen keeps re-checking an unpaid online order before saying it's still waiting (same as the web). */
const CHECK_FOR_MS = 60_000;
const CHECK_EVERY_MS = 3_000;

const FAILED_PAYMENT = new Set(['failed', 'declined', 'cancelled', 'expired']);
const CASH_METHODS = new Set(['cod', 'cash']);

type Outcome = 'confirmed' | 'checking' | 'pending' | 'failed' | 'missing';

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const param = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

/** Copy of the web `outcomeOf` in `components/checkout/OrderConfirmed.tsx`. */
function outcomeOf(
  order: { payment_status?: string; payment_method?: string } | undefined,
  lookedUp: boolean,
  failedHint: boolean,
  timedOut: boolean,
): Outcome {
  const payment = String(order?.payment_status ?? '').toLowerCase();
  if (payment === 'paid') return 'confirmed';
  if (FAILED_PAYMENT.has(payment) || failedHint) return 'failed';
  if (!order) return lookedUp ? 'missing' : 'confirmed';
  // Cash on delivery: nothing to confirm online, the order is placed.
  if (CASH_METHODS.has(String(order.payment_method ?? '').toLowerCase())) return 'confirmed';
  return timedOut ? 'pending' : 'checking';
}

/**
 * After placing an order or coming back from a payment provider (web: `/payment-result/success` and `/faild`).
 * Params: `order_id` (or `merchant_ref_num` / `order_number`), `amount`, and `failed=1` for the failed return.
 */
export default function PaymentResult() {
  const colors = useThemeColors();
  const { t } = useTranslation('checkout');

  const params = useLocalSearchParams();
  const orderId = param(params.order_id) || param(params.merchant_ref_num) || param(params.order_number);
  const amount = param(params.amount);
  const failedHint = param(params.failed) === '1' || param(params.status) === 'failed';
  const validId = isUuid(orderId);

  const [timedOut, setTimedOut] = useState(false);
  const { data, isLoading, isError } = useTrackOrderQuery(orderId, { skip: !validId });
  const order = isError ? undefined : data?.orders?.[0];
  const outcome = outcomeOf(order, validId, failedHint, timedOut);
  // Second subscription to the same cached query: polls only while the payment is still being checked.
  useTrackOrderQuery(orderId, {
    skip: !validId || isLoading || outcome !== 'checking',
    pollingInterval: CHECK_EVERY_MS,
  });
  // Refresh the cart (TheCoins emptied it) and add back the lines left out of a partial order.
  usePendingCart(orderId, !(validId && isLoading) && (outcome === 'confirmed' || outcome === 'failed'));

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), CHECK_FOR_MS);
    return () => clearTimeout(timer);
  }, []);

  const goHome = () => router.replace('/' as Href);
  const number = order?.order_number || (validId ? '' : orderId);
  const total = order?.total ?? (amount ? Number(amount) : undefined);

  if (validId && isLoading) {
    return (
      <SafeAreaView className="bg-page flex-1">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const icon =
    outcome === 'confirmed' ? (
      <Ionicons name="checkmark-circle" size={64} color={colors.success} />
    ) : outcome === 'failed' ? (
      <Ionicons name="close-circle" size={64} color={colors.danger} />
    ) : outcome === 'missing' ? (
      <Ionicons name="help-circle" size={64} color={colors.muted} />
    ) : outcome === 'pending' ? (
      <Ionicons name="time" size={64} color={colors.primary} />
    ) : (
      <ActivityIndicator size="large" color={colors.primary} />
    );

  return (
    <SafeAreaView className="bg-page flex-1">
      <ScrollView contentContainerClassName="flex-grow items-center justify-center px-4 py-8">
        <View className="mb-6">{icon}</View>
        <Text className="text-ink mb-2 text-center text-2xl font-bold">{t(`confirmed.outcome.${outcome}.title`)}</Text>
        <Text className="text-muted mb-6 text-center text-base">{t(`confirmed.outcome.${outcome}.text`)}</Text>

        {!!number && (
          <Text className="text-ink mb-4 text-center text-base font-medium">{t('confirmed.orderId', { number })}</Text>
        )}

        {total != null && !Number.isNaN(total) && outcome !== 'missing' && (
          <View className="border-line bg-surface mb-6 w-full flex-row items-center justify-between rounded-xl border p-4">
            <Text className="text-muted text-sm">{t('confirmed.grandTotal')}</Text>
            <Text className="text-ink text-lg font-bold">{formatMoney(total)} EGP</Text>
          </View>
        )}

        <View className="w-full gap-3">
          {outcome === 'failed' && (
            <Button title={t('confirmed.tryAgain')} onPress={() => router.replace('/cart' as Href)} />
          )}
          <Button title={t('confirmed.backHome')} variant={outcome === 'failed' ? 'outline' : 'primary'} onPress={goHome} />
          <Button
            title={t('confirmed.trackOrder')}
            variant="outline"
            onPress={() =>
              router.push((number ? `/track-order?order=${encodeURIComponent(number)}` : '/track-order') as Href)
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
