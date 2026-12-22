import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { orderGroup, type OrderView } from '@/lib/orders';

const STYLES = {
  completed: { box: 'bg-green-soft', text: 'text-green' },
  shipping: { box: 'bg-yellow/10', text: 'text-yellow' },
  failed: { box: 'bg-red-soft', text: 'text-primary' },
} as const;

/** Status pill: the API's `status_label`, or our group name. */
export function OrderStatusBadge({ order }: { order: OrderView }) {
  const { t } = useTranslation('dashboard');
  const group = orderGroup(order.status);
  const s = STYLES[group];
  return (
    <View className={`rounded-full px-2.5 py-1 ${s.box}`}>
      <Text className={`text-xs font-semibold ${s.text}`}>{order.status_label || t(`orders.status.${group}`)}</Text>
    </View>
  );
}
