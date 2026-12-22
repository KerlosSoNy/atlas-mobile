import React, { useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { useTrackOrderQuery } from '@/redux/slices/OrderSlice';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useThemeColors } from '@/lib/theme';

export default function TrackOrderScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('trackOrder');
  const router = useRouter();
  const params = useLocalSearchParams();

  const [orderNumber, setOrderNumber] = useState((params.order as string) || '');
  const [phone, setPhone] = useState('');

  const { data, isLoading, isError, refetch } = useTrackOrderQuery(orderNumber, {
    skip: !orderNumber.trim(),
  });

  const handleSubmit = async () => {
    if (!orderNumber.trim()) {
      Alert.alert(t('errors.number'));
      return;
    }
    if (!phone.trim()) {
      Alert.alert(t('errors.phone'));
      return;
    }
    await refetch();
  };

  const handleClose = () => {
    router.back();
  };

  const order = data?.orders?.[0];

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('title')} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('title')} />
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="alert-circle" size={64} color="#EF4444" className="mb-4" />
          <Text className="text-ink text-lg font-medium text-center mb-2">{t('errors.notFound')}</Text>
          <Text className="text-muted text-base text-center mb-6">{t('errors.failed')}</Text>
          <Button title={t('close')} onPress={handleClose} />
        </View>
      </SafeAreaView>
    );
  }

  if (order) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('title')} />
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="checkmark-circle" size={64} color="#10B981" className="mb-4" />
          <Text className="text-ink text-2xl font-bold mb-2">{t('title')}</Text>
          <Text className="text-muted text-base text-center mb-8">{t('text')}</Text>

          <View className="w-full mb-8">
            <View className="bg-surface border border-line rounded-xl p-4 mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-muted text-sm">{t('orderNumber')}</Text>
                <Text className="text-ink text-lg font-bold">{order.order_number}</Text>
              </View>
              {order.total && (
                <View className="flex-row justify-between">
                  <Text className="text-muted text-sm">{t('total')}</Text>
                  <Text className="text-ink font-medium">{order.total} EGP</Text>
                </View>
              )}
            </View>

            <Button title={t('close')} onPress={handleClose} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-page">
      <BackHeader title={t('title')} />

      <View className="flex-1 px-4">
        <Text className="text-ink text-xl font-bold mb-6 text-center">{t('title')}</Text>
        <Text className="text-muted text-base text-center mb-8">{t('text')}</Text>

        <View className="mb-6">
          <Input
            label={t('orderNumber')}
            value={orderNumber}
            onChangeText={setOrderNumber}
            placeholder={t('orderNumber')}
            keyboardType="default"
          />
        </View>

        <View className="mb-6">
          <View className="flex-row items-center border border-line rounded-xl bg-surface px-3">
            <Text className="text-muted ms-2">+20/</Text>
            <TextInput
              className="flex-1 px-2"
              placeholder={t('phonePlaceholder')}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoCapitalize="none"
              maxLength={11}
            />
          </View>
        </View>

        <Button title={t('find')} onPress={handleSubmit} disabled={isLoading || !orderNumber.trim()} />

        <View className="mt-6">
          <Text className="text-muted text-xs text-center px-4">
            {t('privacy')}
          </Text>
        </View>

        <View className="flex-row justify-center gap-4 mt-6">
          <Text className="text-muted text-sm">{t('help')}</Text>
          <Text className="text-muted text-sm">{t('contact')}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}