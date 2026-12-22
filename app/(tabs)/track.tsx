import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { OrderHistoryList } from '@/components/dashboard/OrderHistoryList';
import { TrackOrderForm } from '@/components/dashboard/TrackOrderForm';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useThemeColors } from '@/lib/theme';

/**
 * Track order tab (web navbar "Order Tracking", shown to everyone).
 * Signed in: the order history with each order's tracker. Guest: the order number + mobile form.
 */
export default function TrackTab() {
  const { t } = useTranslation('nav');
  const signedIn = useIsSignedIn();
  const colors = useThemeColors();

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="px-4 pb-2 pt-2">
        <Text className="text-2xl font-bold text-ink">{t('orderTracking')}</Text>
      </View>
      {signedIn === null ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : signedIn ? (
        <OrderHistoryList />
      ) : (
        <TrackOrderForm />
      )}
    </SafeAreaView>
  );
}
