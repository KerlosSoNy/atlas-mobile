import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { type PaymentMethod } from '@/redux/slices/PaymentSlice';
import { isOnlineMethod, type CheckoutForm } from './useCheckoutForm';
import { useThemeColors } from '@/lib/theme';
import { showError } from './checkoutErrors';
import { Section } from './Section';
import { RadioCard } from './RadioCard';

const METHOD_LABEL: Record<string, string> = {
  paymob: 'cards',
  instapay: 'instapay',
  fawry: 'fawry',
  fawry_plus: 'fawry',
  wallet: 'wallet',
  bank_transfer: 'bankTransfer',
  apple_pay: 'applePay',
};

export function PaymentSection({ form }: { form: CheckoutForm }) {
  const colors = useThemeColors();
  const { t } = useTranslation('checkout', { keyPrefix: 'payment' });
  const { formik, methods } = form;
  const selected = formik.values.payment_method;
  const cod = methods.find((m) => m.type === 'cod');
  const online = methods.filter((m) => isOnlineMethod(m.type));
  const onlineSelected = !!selected && isOnlineMethod(selected);
  const label = (m: PaymentMethod) => (METHOD_LABEL[m.type] ? t(`methods.${METHOD_LABEL[m.type]}`) : m.name);

  return (
    <Section title={t('title')} text={t('subtitle')}>
      {!methods.length ? <Text className="text-sm text-muted">{t('loading')}</Text> : null}
      {cod ? (
        <RadioCard checked={selected === 'cod'} onPress={() => formik.setFieldValue('payment_method', 'cod')} title={t('cod.title')} text={t('cod.text')} />
      ) : null}
      {online.length ? (
        <RadioCard
          checked={onlineSelected}
          onPress={() => !onlineSelected && formik.setFieldValue('payment_method', online[0].type)}
          title={t('online.title')}
          text={t('online.text')}
        />
      ) : null}
      {onlineSelected && online.length > 1 ? (
        <View className="gap-2 ps-6">
          {online.map((m) => (
            <RadioCard key={m.id} checked={selected === m.type} onPress={() => formik.setFieldValue('payment_method', m.type)} title={label(m)} />
          ))}
        </View>
      ) : null}
      {showError(formik, 'payment_method') ? <Text className="text-xs text-primary">{showError(formik, 'payment_method')}</Text> : null}
      <View className="flex-row items-center gap-2">
        <Ionicons name="lock-closed-outline" size={14} color={colors.muted} />
        <Text className="text-xs text-muted">{t('secure')}</Text>
      </View>
    </Section>
  );
}
