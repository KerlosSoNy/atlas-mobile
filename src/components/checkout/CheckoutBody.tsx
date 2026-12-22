import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Toast } from '@/components/Toast';
import { type CartItem, type CartResponse } from '@/redux/slices/CartSlice';
import { type PaymentMethod } from '@/redux/slices/PaymentSlice';
import { formatMoney } from '@/lib/cart';
import { type CopyType } from '@/lib/copyType';
import type { Address, DeliveryCity } from '@/types';
import { useCheckoutForm } from './useCheckoutForm';
import { showError } from './checkoutErrors';
import { StepNotice } from './StepNotice';
import { ContactSection } from './ContactSection';
import { DeliverySection } from './DeliverySection';
import { PaymentSection } from './PaymentSection';
import { SummarySection } from './SummarySection';
import { CheckRow } from './CheckRow';

const stripTags = (s: string) => s.replace(/<\/?(link|req)>/g, '');

type BodyProps = {
  cart: CartResponse;
  items: CartItem[];
  methods: PaymentMethod[];
  cities: DeliveryCity[];
  addresses: Address[];
  pickupBranchId: string | null;
  authenticated: boolean;
  profile?: { name: string; email: string; phone: string };
  refetchCart: () => void;
  step: { first: CopyType; pick: (type: CopyType) => void } | null;
};

export function CheckoutBody({ step, ...input }: BodyProps) {
  const { t } = useTranslation('checkout');
  const form = useCheckoutForm(input);
  const { formik, toast, setToast } = form;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView className="flex-1" contentContainerClassName="gap-6 px-4 pb-8" keyboardShouldPersistTaps="handled">
        {step ? <StepNotice first={step.first} onPick={step.pick} /> : null}
        <ContactSection form={form} />
        {form.needsDelivery ? <DeliverySection form={form} addresses={input.addresses} /> : null}
        <PaymentSection form={form} />
        <SummarySection form={form} />
        <View className="gap-3">
          <CheckRow
            checked={formik.values.auto_signin}
            onToggle={() => formik.setFieldValue('auto_signin', !formik.values.auto_signin)}
            label={stripTags(t('consent'))}
            error={showError(formik, 'auto_signin')}
          />
          {form.mode !== 'delivery' ? (
            <CheckRow
              checked={formik.values.ebook_terms}
              onToggle={() => formik.setFieldValue('ebook_terms', !formik.values.ebook_terms)}
              label={stripTags(t('terms'))}
              error={showError(formik, 'ebook_terms')}
            />
          ) : null}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} className="border-t border-line bg-background px-4 pt-3">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="font-semibold text-ink">{t('summary.grandTotal')}</Text>
          <Text className="text-lg font-bold text-ink">{t('summary.price', { amount: formatMoney(form.grandTotal) })}</Text>
        </View>
        <Button
          title={t('proceed')}
          onPress={() => formik.handleSubmit()}
          loading={formik.isSubmitting}
          disabled={formik.isSubmitting || form.calculating}
        />
      </SafeAreaView>

      <Toast message={toast?.message ?? ''} type={toast?.type ?? 'success'} visible={!!toast} onVisibleChange={(v) => !v && setToast(null)} />
    </KeyboardAvoidingView>
  );
}
