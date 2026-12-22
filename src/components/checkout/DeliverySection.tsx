import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/Input';
import { subZonesOf } from '@/lib/delivery';
import type { Address } from '@/types';
import { type CheckoutForm } from './useCheckoutForm';
import { showError } from './checkoutErrors';
import { Section } from './Section';
import { RadioCard } from './RadioCard';
import { PickerList } from './PickerList';

export function DeliverySection({ form, addresses }: { form: CheckoutForm; addresses: Address[] }) {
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
