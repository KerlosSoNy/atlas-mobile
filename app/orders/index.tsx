import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { OrderHistoryList } from '@/components/dashboard/OrderHistoryList';

/** Order history (web `/profile/orders`, `OrderHistory.tsx`). */
export default function OrdersScreen() {
  const { t } = useTranslation('dashboard');
  return (
    <SignedInScreen title={t('orders.title')}>
      <OrderHistoryList />
    </SignedInScreen>
  );
}
