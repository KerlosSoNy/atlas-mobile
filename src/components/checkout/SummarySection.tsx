import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { cartLineTotal, formatMoney } from '@/lib/cart';
import { displayName, getCartItemCopyType } from '@/lib/copyType';
import { type CheckoutForm } from './useCheckoutForm';
import { Section } from './Section';
import { Row } from './Row';

export function SummarySection({ form }: { form: CheckoutForm }) {
  const { t } = useTranslation('checkout', { keyPrefix: 'summary' });
  const v = form.formik.values;
  const money = (amount: number) => t('price', { amount: formatMoney(amount) });
  const delivery = form.calculating ? t('calculating') : v.shipping == null ? t('chooseCity') : v.shipping === 0 ? t('free') : money(v.shipping);

  return (
    <Section title={t(`title.${form.mode}`)}>
      <View className="gap-3 rounded-lg border border-line bg-background p-4">
        {v.items.map((line) => {
          const copy = getCartItemCopyType(line);
          return (
            <View key={line.id} className="flex-row items-start gap-3">
              <View className="flex-1">
                <Text className="font-semibold text-ink" numberOfLines={2}>
                  {displayName(line.name)}
                </Text>
                <Text className="text-xs text-muted">
                  {copy ? `${t(copy)} · ` : ''}
                  {t('qty', { count: line.quantity })}
                </Text>
              </View>
              <Text className="font-semibold text-ink">{money(cartLineTotal(line))}</Text>
            </View>
          );
        })}
        <View className="h-px bg-line" />
        <Row label={t('subtotal')} value={money(v.subtotal)} />
        {v.discount ? <Row label={t('discount')} value={`- ${money(v.discount)}`} /> : null}
        {form.needsDelivery ? <Row label={t('delivery')} value={delivery} /> : null}
        {v.tax ? <Row label={t('tax')} value={money(v.tax)} /> : null}
        <View className="h-px bg-line" />
        <Row label={t('grandTotal')} value={money(form.grandTotal)} bold />
      </View>
    </Section>
  );
}
