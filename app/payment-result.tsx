import React, { useEffect, useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useTrackOrderQuery } from '@/redux/slices/OrderSlice';
import { formatMoney } from '@/lib/cart';
import { Button } from '@/components/Button';
import { useThemeColors } from '@/lib/theme';

export default function PaymentResult() {
  const colors = useThemeColors();
  const { t } = useTranslation('paymentResult');
  const { t: tConfirmed } = useTranslation('checkout');

  const params = useLocalSearchParams();
  const orderId = (params.order_id as string | undefined) ?? '';

  const { data: order, isLoading, error, refetch } = useTrackOrderQuery(
    orderId,
    { skip: !orderId }
  );

  useEffect(() => {
    if (orderId) {
      void refetch();
    }
  }, [orderId, refetch]);

  const orderStatus = useMemo(() => {
    if (!order?.orders?.[0]) return 'missing';
    const paymentStatus = order.orders[0].payment_status;
    if (paymentStatus === 'paid') return 'confirmed';
    if (
      paymentStatus === 'failed' ||
      paymentStatus === 'declined' ||
      paymentStatus === 'cancelled' ||
      paymentStatus === 'expired'
    ) {
      return 'failed';
    }
    if (paymentStatus === 'pending') return 'pending';
    return 'checking';
  }, [order]);

  const totalAmount = useMemo(() => {
    if (!order?.orders?.[0]) return 0;
    return order.orders[0].total ?? order.orders[0].subtotal ?? 0;
  }, [order]);

  const orderNumber = order?.orders?.[0]?.order_number ?? orderId;

  if (isLoading || !orderId) {
    return (
      <SafeAreaView edges={['top']} className="bg-page flex-1">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView edges={['top']} className="bg-page flex-1 px-4">
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="alert-circle" size={48} color="#EF4444" className="mb-4" />
          <Text className="text-ink text-lg font-medium text-center mb-2">{t('errorTitle')}</Text>
          <Text className="text-muted text-base text-center mb-6">{t('errorMessage')}</Text>
          <Button
            title={tConfirmed('tryAgain')}
            onPress={() => void refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="bg-page flex-1 px-4 pb-6">
      <View className="flex-row items-center justify-between mb-8">
        <Text className="text-ink text-xl font-semibold">{t('orderConfirmation.title')}</Text>
      </View>

      <View className="mb-6">
        <Text className="text-muted text-sm mb-1">{tConfirmed('orderNumber')}</Text>
        <Text className="text-ink text-base font-medium">{orderNumber}</Text>
      </View>

      {orderStatus === 'confirmed' ? (
        <View className="flex-1 items-center justify-center text-center">
          <Ionicons name="checkmark-circle" size={64} color="#10B981" className="mb-6" />
          <Text className="text-ink text-2xl font-bold mb-2">{t('orderConfirmation.title')}</Text>
          <Text className="text-muted text-base mb-8">{t('orderConfirmation.subtitle')}</Text>

          <View className="w-full px-2 mb-8">
            <View className="bg-surface border border-line rounded-xl p-4 mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-muted text-sm">{t('totalAmount')}</Text>
                <Text className="text-ink text-lg font-bold">
                  {formatMoney(totalAmount)} EGP
                </Text>
              </View>
            </View>

            <Button
              title={t('orderConfirmation.continueShopping')}
              onPress={() => {}}
            />
          </View>
        </View>
      ) : orderStatus === 'failed' ? (
        <View className="flex-1 items-center justify-center text-center">
          <Ionicons name="alert-circle" size={64} color="#EF4444" className="mb-6" />
          <Text className="text-ink text-2xl font-bold mb-2">{t('errorTitle')}</Text>
          <Text className="text-muted text-base mb-8">{t('errorMessage')}</Text>

          <View className="w-full px-2 mb-6">
            <Button
              title={t('backToHome')}
              onPress={() => {}}
            />
          </View>
        </View>
      ) : orderStatus === 'pending' ? (
        <View className="flex-1 items-center justify-center text-center">
          <ActivityIndicator size="large" color={colors.primary} className="mb-6" />
          <Text className="text-ink text-xl font-bold mb-2">{tConfirmed('outcome.checking.title')}</Text>
          <Text className="text-muted text-base mb-8">{tConfirmed('outcome.checking.text')}</Text>

          <View className="w-full px-2 mb-6">
            <Button
              title={tConfirmed('tryAgain')}
              onPress={() => void refetch()}
            />
          </View>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center text-center">
          <Ionicons name="help-circle" size={64} color={colors.muted} className="mb-6" />
          <Text className="text-ink text-xl font-bold mb-2">{tConfirmed('outcome.missing.title')}</Text>
          <Text className="text-muted text-base mb-8">{tConfirmed('outcome.missing.text')}</Text>

          <View className="w-full px-2 mb-6">
            <Button
              title={t('backToHome')}
              onPress={() => {}}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
