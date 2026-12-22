import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ORDER_STEPS } from '@/lib/orders';

/** Four-step progress bar for an order (web `OrderTracker`). Hidden for failed orders. */
export function OrderTracker({ step }: { step: number }) {
  const { t } = useTranslation('dashboard');
  if (step <= 0) return null;

  return (
    <View className="mt-4 flex-row gap-2">
      {ORDER_STEPS.map((key, i) => {
        const reached = i < step;
        return (
          <View key={key} className="flex-1">
            <View className={reached ? 'h-1.5 rounded-full bg-soft-copy' : 'h-1.5 rounded-full border border-dashed border-line'} />
            <Text className={`mt-1.5 text-xs font-medium ${reached ? 'text-ink' : 'text-muted'}`} numberOfLines={1}>
              {t(`orders.tracker.${key}.label`)}
            </Text>
            <Text className="text-[10px] text-muted" numberOfLines={1}>
              {t(`orders.tracker.${key}.time`)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
