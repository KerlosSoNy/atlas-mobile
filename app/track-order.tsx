import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { BackHeader } from '@/components/BackHeader';
import { TrackOrderForm } from '@/components/dashboard/TrackOrderForm';

/** Order tracking opened from a link (`/track-order?order=`). The tab version is app/(tabs)/track.tsx. */
export default function TrackOrderScreen() {
  const { t } = useTranslation('trackOrder');
  const router = useRouter();
  const params = useLocalSearchParams<{ order?: string }>();

  return (
    <SafeAreaView className="flex-1 bg-page">
      <BackHeader title={t('title')} />
      <TrackOrderForm
        initialOrder={typeof params.order === 'string' ? params.order : ''}
        onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </SafeAreaView>
  );
}
