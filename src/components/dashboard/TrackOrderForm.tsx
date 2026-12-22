import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

import { useTrackOrderQuery } from '@/redux/slices/OrderSlice';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PhoneInput } from '@/components/PhoneInput';
import { useThemeColors } from '@/lib/theme';

// The theme has no success/error colour tokens yet, so these icons keep their hex values.
const SUCCESS = '#10B981';
const ERROR = '#EF4444';

type Props = {
  /** Order number to look up at once (e.g. from a `?order=` link). */
  initialOrder?: string;
  /** Called by the Close button. Without it, Close clears the form for a new search. */
  onClose?: () => void;
};

/**
 * Guest order tracking (web "Order Tracking"): order number + mobile, then the result.
 * Used by the /track-order screen and the Track order tab.
 */
export function TrackOrderForm({ initialOrder = '', onClose }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation('trackOrder');

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState('');
  // The number that was submitted. Typing does not start a lookup.
  const [submitted, setSubmitted] = useState(initialOrder.trim());

  const { data, isFetching, isError, refetch } = useTrackOrderQuery(submitted, {
    skip: !submitted,
  });

  const handleSubmit = () => {
    const value = orderNumber.trim();
    if (!value) {
      Alert.alert(t('errors.number'));
      return;
    }
    if (!phone.trim()) {
      Alert.alert(t('errors.phone'));
      return;
    }
    if (value === submitted) refetch();
    else setSubmitted(value);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    setSubmitted('');
    setOrderNumber('');
    setPhone('');
  };

  const order = submitted ? data?.orders?.[0] : undefined;

  if (isFetching) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (submitted && isError) {
    return (
      <View className="flex-1 items-center justify-center px-4">
        <Ionicons name="alert-circle" size={64} color={ERROR} className="mb-4" />
        <Text className="mb-2 text-center text-lg font-medium text-ink">{t('errors.notFound')}</Text>
        <Text className="mb-6 text-center text-base text-muted">{t('errors.failed')}</Text>
        <Button title={t('close')} onPress={handleClose} />
      </View>
    );
  }

  if (order) {
    return (
      <View className="flex-1 items-center justify-center px-4">
        <Ionicons name="checkmark-circle" size={64} color={SUCCESS} className="mb-4" />
        <Text className="mb-2 text-2xl font-bold text-ink">{t('title')}</Text>
        <Text className="mb-8 text-center text-base text-muted">{t('text')}</Text>

        <View className="mb-8 w-full">
          <View className="mb-4 rounded-xl border border-line bg-surface p-4">
            <View className="mb-2 flex-row justify-between">
              <Text className="text-sm text-muted">{t('orderNumber')}</Text>
              <Text className="text-lg font-bold text-ink">{order.order_number}</Text>
            </View>
            {order.total ? (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">{t('total')}</Text>
                <Text className="font-medium text-ink">{order.total} EGP</Text>
              </View>
            ) : null}
          </View>

          <Button title={t('close')} onPress={handleClose} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-8">
      <Text className="mb-6 text-center text-xl font-bold text-ink">{t('title')}</Text>
      <Text className="mb-8 text-center text-base text-muted">{t('text')}</Text>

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
        <PhoneInput value={phone} onChangeText={setPhone} placeholder={t('phonePlaceholder')} />
      </View>

      <Button title={t('find')} onPress={handleSubmit} disabled={!orderNumber.trim()} />

      <View className="mt-6">
        <Text className="px-4 text-center text-xs text-muted">{t('privacy')}</Text>
      </View>

      <View className="mt-6 flex-row justify-center gap-4">
        <Text className="text-sm text-muted">{t('help')}</Text>
        <Text className="text-sm text-muted">{t('contact')}</Text>
      </View>
    </ScrollView>
  );
}
