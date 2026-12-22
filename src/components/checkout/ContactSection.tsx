import { useTranslation } from 'react-i18next';
import { Input } from '@/components/Input';
import { PhoneInput } from '@/components/PhoneInput';
import { type CheckoutForm } from './useCheckoutForm';
import { showError } from './checkoutErrors';
import { Section } from './Section';

export function ContactSection({ form }: { form: CheckoutForm }) {
  const { t } = useTranslation('checkout');
  const { formik } = form;
  return (
    <Section title={t('contactTitle')} text={t('contactText')}>
      <Input
        label={t('fields.name')}
        placeholder={t('fields.namePlaceholder')}
        value={formik.values.customer_name}
        onChangeText={(v) => formik.setFieldValue('customer_name', v)}
        error={showError(formik, 'customer_name')}
      />
      <PhoneInput
        label={t('fields.phone')}
        value={formik.values.customer_phone}
        onChangeText={(v) => formik.setFieldValue('customer_phone', v)}
        onBlur={() => formik.setFieldTouched('customer_phone')}
        error={showError(formik, 'customer_phone')}
      />
    </Section>
  );
}
