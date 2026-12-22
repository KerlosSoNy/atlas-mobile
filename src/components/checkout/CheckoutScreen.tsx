import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Toast } from '@/components/Toast';
import { useGetCartQuery, type CartItem, type CartResponse } from '@/redux/slices/CartSlice';
import { useGetPaymentMethodsQuery, type PaymentMethod } from '@/redux/slices/PaymentSlice';
import { useGetAllBranchesQuery } from '@/redux/slices/BranchesSlice';
import { useGetAddressQuery, useGetDeliveryLocationsQuery } from '@/redux/slices/AddressesSlice';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import { isAuthenticated } from '@/lib/sessionStorage';
import { cartLineTotal, formatMoney, splitCart } from '@/lib/cart';
import { displayName, getCartItemCopyType, type CopyType } from '@/lib/copyType';
import { subZonesOf } from '@/lib/delivery';
import type { Address, DeliveryCity } from '@/types';
import { isOnlineMethod, useCheckoutForm, type CheckoutForm } from './useCheckoutForm';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

type Props = { type?: CopyType; first?: CopyType };

const METHOD_LABEL: Record<string, string> = {
  paymob: 'cards',
  instapay: 'instapay',
  fawry: 'fawry',
  fawry_plus: 'fawry',
  wallet: 'wallet',
  bank_transfer: 'bankTransfer',
  apple_pay: 'applePay',
};

const stripTags = (s: string) => s.replace(/<\/?(link|req)>/g, '');

/** Mobile port of the web AtlasCheckout page (`/check-out`). */
export function CheckoutScreen({ type, first = 'hard' }: Props) {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const router = useRouter();
  const { t } = useTranslation('checkout');
  const { t: tCommon } = useTranslation('common');
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    isAuthenticated().then(setAuthenticated).catch(() => setAuthenticated(false));
  }, []);

  const cartQ = useGetCartQuery();
  const methodsQ = useGetPaymentMethodsQuery();
  const branchesQ = useGetAllBranchesQuery();
  const citiesQ = useGetDeliveryLocationsQuery();
  const addressesQ = useGetAddressQuery(undefined, { skip: !authenticated });
  const profileQ = useGetProfileQuery(undefined, { skip: !authenticated });

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const all = cartQ.data?.items ?? [];
  const group = type ? splitCart(all).find((c) => c.type === type)?.lines ?? [] : all;
  const twoStep = group.some((i) => getCartItemCopyType(i) === 'soft') && group.some((i) => getCartItemCopyType(i) === 'hard');
  const items = twoStep ? group.filter((i) => getCartItemCopyType(i) === first) : group;

  const pickupBranchId = (branchesQ.data ?? []).find((b) => b.can_pickup && b.is_active !== false)?.id ?? null;
  const customer = profileQ.data?.customer;
  const profile = customer ? { name: customer.name ?? '', email: customer.email ?? '', phone: customer.phone ?? '' } : undefined;

  const loading =
    authenticated === null ||
    cartQ.isLoading ||
    methodsQ.isLoading ||
    branchesQ.isLoading ||
    citiesQ.isLoading ||
    (authenticated && (addressesQ.isLoading || profileQ.isLoading));

  const pick = (next: CopyType) => router.replace({ pathname: '/check-out', params: { ...(type ? { type } : {}), first: next } });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable onPress={back} className="h-10 w-10 items-center justify-center rounded-full bg-surface" accessibilityRole="button" accessibilityLabel={t('back')}>
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
        </Pressable>
        <Text className="flex-1 text-lg font-bold text-ink">{t('title')}</Text>
        {items.length ? <Text className="text-sm text-muted">{t('items', { count: items.length })}</Text> : null}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : cartQ.isError || !cartQ.data ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-center text-muted">{tCommon('loadFailed')}</Text>
          <Pressable onPress={() => cartQ.refetch()} className="rounded-full bg-primary px-6 py-2">
            <Text className="font-semibold text-white">{tCommon('retry')}</Text>
          </Pressable>
        </View>
      ) : !items.length ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Ionicons name="bag-outline" size={48} color={colors.muted} />
          <Text className="text-lg font-bold text-ink">{t('emptyTitle')}</Text>
          <Text className="text-center text-muted">{t('emptyText')}</Text>
          <Pressable onPress={() => router.replace('/')} className="rounded-full bg-primary px-6 py-2">
            <Text className="font-semibold text-white">{t('browse')}</Text>
          </Pressable>
        </View>
      ) : (
        <CheckoutBody
          key={`${type ?? 'all'}-${twoStep ? first : 'one'}`}
          cart={cartQ.data}
          items={items}
          methods={methodsQ.data?.methods ?? []}
          cities={citiesQ.data?.cities ?? []}
          addresses={addressesQ.data?.data ?? []}
          pickupBranchId={pickupBranchId}
          authenticated={!!authenticated}
          profile={profile}
          refetchCart={cartQ.refetch}
          step={twoStep ? { first, pick } : null}
        />
      )}
    </SafeAreaView>
  );
}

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

function CheckoutBody({ step, ...input }: BodyProps) {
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

function showError(formik: CheckoutForm['formik'], field: string): string | undefined {
  const touched = (formik.touched as Record<string, unknown>)[field];
  const error = (formik.errors as Record<string, unknown>)[field];
  return (touched || formik.submitCount > 0) && typeof error === 'string' ? error : undefined;
}

function Section({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <View>
        <Text className="text-base font-bold text-ink">{title}</Text>
        {text ? <Text className="text-sm text-muted">{text}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function StepNotice({ first, onPick }: { first: CopyType; onPick: (type: CopyType) => void }) {
  const colors = useThemeColors();
  const { t } = useTranslation('checkout', { keyPrefix: 'steps' });
  const soft = first === 'soft';
  return (
    <View className={`gap-2 rounded-lg border p-4 ${soft ? 'border-soft-copy/30 bg-soft-copy-bg' : 'border-line bg-hard-copy-bg'}`}>
      <Text className={`text-xs font-bold uppercase ${soft ? 'text-soft-copy' : 'text-hard-copy'}`}>{t('of', { step: 1 })}</Text>
      <Text className="text-base font-bold text-ink">{t(`${first}First.title1`)}</Text>
      <Text className="text-sm text-muted">{t(`${first}First.text1`)}</Text>
      <Text className="mt-1 text-xs font-semibold text-ink">{t('pickFirst')}</Text>
      <View className="flex-row rounded-lg border border-line bg-background p-1">
        {(['hard', 'soft'] as const).map((option) => {
          const selected = option === first;
          const on = option === 'soft' ? 'bg-soft-copy' : 'bg-ink';
          return (
            <Pressable
              key={option}
              onPress={() => !selected && onPick(option)}
              className={`h-10 flex-1 flex-row items-center justify-center gap-2 rounded-md ${selected ? on : ''}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Ionicons name={option === 'soft' ? 'flash' : 'car'} size={16} color={selected ? '#FFFFFF' : colors.muted} />
              <Text className={`text-sm font-semibold ${selected ? 'text-white' : 'text-muted'}`}>{t(option === 'soft' ? 'softOption' : 'hardOption')}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ContactSection({ form }: { form: CheckoutForm }) {
  const { t } = useTranslation('checkout');
  const { formik } = form;
  const phoneDigits = formik.values.customer_phone.replace(/^\+20/, '');
  return (
    <Section title={t('contactTitle')} text={t('contactText')}>
      <Input
        label={t('fields.name')}
        placeholder={t('fields.namePlaceholder')}
        value={formik.values.customer_name}
        onChangeText={(v) => formik.setFieldValue('customer_name', v)}
        error={showError(formik, 'customer_name')}
      />
      <View className="gap-1">
        <Text className="text-sm font-medium text-ink">{t('fields.phone')}</Text>
        <View className="flex-row items-start gap-2">
          <View className="h-12 justify-center rounded-md border border-line bg-surface px-3">
            <Text className="font-semibold text-ink">+20</Text>
          </View>
          <View className="flex-1">
            <Input
              placeholder="1X XXXX XXXX"
              keyboardType="phone-pad"
              value={phoneDigits}
              onChangeText={(v) => {
                const digits = v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10);
                formik.setFieldValue('customer_phone', digits ? `+20${digits}` : '');
              }}
              error={showError(formik, 'customer_phone')}
            />
          </View>
        </View>
      </View>
    </Section>
  );
}

function RadioCard({ checked, onPress, title, text }: { checked: boolean; onPress: () => void; title: string; text?: string }) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-md border bg-background px-4 py-3 ${checked ? 'border-ink' : 'border-line'}`}
      accessibilityRole="radio"
      accessibilityState={{ checked }}
    >
      <Ionicons name={checked ? 'radio-button-on' : 'radio-button-off'} size={20} color={checked ? colors.ink : colors.muted} />
      <View className="flex-1">
        <Text className="font-semibold text-ink">{title}</Text>
        {text ? <Text className="text-xs text-muted">{text}</Text> : null}
      </View>
    </Pressable>
  );
}

function PickerList<T>({
  label,
  value,
  options,
  getKey,
  getLabel,
  onSelect,
  error,
}: {
  label: string;
  value: string | null;
  options: T[];
  getKey: (o: T) => string;
  getLabel: (o: T) => string;
  onSelect: (o: T) => void;
  error?: string;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation('checkout');
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => getKey(o) === value);
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-ink">{label}</Text>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        className={`h-12 flex-row items-center justify-between rounded-md border bg-background px-3 ${error ? 'border-primary' : 'border-line'}`}
      >
        <Text className={selected ? 'text-ink' : 'text-muted'}>{selected ? getLabel(selected) : t('fields.select')}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
      {open ? (
        <View className="max-h-64 overflow-hidden rounded-md border border-line bg-background">
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
            {options.map((o) => {
              const key = getKey(o);
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    onSelect(o);
                    setOpen(false);
                  }}
                  className={`border-b border-line px-3 py-3 ${key === value ? 'bg-surface' : ''}`}
                >
                  <Text className="text-ink">{getLabel(o)}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
      {error ? <Text className="text-xs text-primary">{error}</Text> : null}
    </View>
  );
}

function DeliverySection({ form, addresses }: { form: CheckoutForm; addresses: Address[] }) {
  const { t } = useTranslation('checkout');
  const { formik, cityList } = form;
  const v = formik.values;
  const city = useMemo(() => cityList.find((c) => c.zone_id === v.delivery_zone_id), [cityList, v.delivery_zone_id]);
  const zones = subZonesOf(city);
  const useSaved = addresses.length > 0 && v.address_mode === 'saved';

  return (
    <Section title={t('deliveryTitle')}>
      {addresses.length ? (
        <View className="gap-2">
          <Text className="text-sm font-medium text-ink">{t('fields.deliverTo')}</Text>
          {addresses.map((a) => (
            <RadioCard
              key={a.id}
              checked={useSaved && v.address?.id === a.id}
              onPress={() => {
                formik.setFieldValue('address_mode', 'saved');
                formik.setFieldValue('address', {
                  id: a.id,
                  delivery_zone_id: a.delivery_zone_id ?? null,
                  delivery_sub_zone_id: a.delivery_sub_zone_id ?? null,
                });
              }}
              title={[a.address, a.delivery_sub_zone_name, a.delivery_zone_name].filter(Boolean).join(', ')}
              text={a.label ?? undefined}
            />
          ))}
          <RadioCard checked={!useSaved} onPress={() => formik.setFieldValue('address_mode', 'new')} title={t('fields.newAddress')} />
          {showError(formik, 'address') ? <Text className="text-xs text-primary">{showError(formik, 'address')}</Text> : null}
        </View>
      ) : null}

      {!useSaved ? (
        <View className="gap-3">
          <Input
            label={t('fields.address')}
            placeholder={t('fields.addressPlaceholder')}
            value={v.delivery_address}
            onChangeText={(text) => formik.setFieldValue('delivery_address', text)}
            error={showError(formik, 'delivery_address')}
            multiline
          />
          <PickerList
            label={t('fields.city')}
            value={v.delivery_zone_id}
            options={cityList}
            getKey={(c) => c.zone_id ?? ''}
            getLabel={(c) => c.governorate_name || c.name || ''}
            onSelect={(c) => {
              formik.setFieldValue('delivery_zone_id', c.zone_id);
              formik.setFieldValue('delivery_sub_zone_id', null);
            }}
            error={showError(formik, 'delivery_zone_id')}
          />
          {zones.length ? (
            <PickerList
              label={t('fields.zone')}
              value={v.delivery_sub_zone_id}
              options={zones}
              getKey={(z) => z.sub_zone_id ?? ''}
              getLabel={(z) => z.sub_zone_name || z.area_name}
              onSelect={(z) => formik.setFieldValue('delivery_sub_zone_id', z.sub_zone_id ?? null)}
              error={showError(formik, 'delivery_sub_zone_id')}
            />
          ) : null}
        </View>
      ) : null}
    </Section>
  );
}

function PaymentSection({ form }: { form: CheckoutForm }) {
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

function SummarySection({ form }: { form: CheckoutForm }) {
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

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className={bold ? 'font-bold text-ink' : 'text-sm text-muted'}>{label}</Text>
      <Text className={bold ? 'text-lg font-bold text-ink' : 'text-sm text-ink'}>{value}</Text>
    </View>
  );
}

function CheckRow({ checked, onToggle, label, error }: { checked: boolean; onToggle: () => void; label: string; error?: string }) {
  return (
    <View className="gap-1">
      <Pressable onPress={onToggle} className="flex-row items-start gap-3" accessibilityRole="checkbox" accessibilityState={{ checked }}>
        <View
          className={`size-6 items-center justify-center rounded ${checked ? 'bg-primary' : `border ${error ? 'border-primary' : 'border-line'} bg-background`}`}
        >
          {checked ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
        </View>
        <Text className="flex-1 text-[12px] text-ink">{label}</Text>
      </Pressable>
      {error ? <Text className="ms-9 text-xs text-primary">{error}</Text> : null}
    </View>
  );
}
