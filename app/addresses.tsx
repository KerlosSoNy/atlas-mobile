import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  Pressable,
  Modal,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { pushOnce } from '@/lib/navigation';
import { FlashList } from '@shopify/flash-list';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import {
  useGetAddressQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useGetDeliveryLocationsQuery,
  type AddressPayload,
} from '@/redux/slices/AddressesSlice';
import { sortedCities } from '@/lib/delivery';
import type { Address } from '@/types';
import { useThemeColors } from '@/lib/theme';

// Same fields and rules as the web form (`../atlas/src/components/dashboard/Addresses.tsx`).
type FormValues = {
  label: string;
  address: string;
  cityId: string; // delivery_zone_id of the chosen city
  building: string;
  floor: string;
  apartment: string;
  isDefault: boolean;
};

const EMPTY: FormValues = { label: '', address: '', cityId: '', building: '', floor: '', apartment: '', isDefault: false };

/** One line for a saved address, as the web shows it. */
const fullAddress = (a: Address) =>
  [a.address, a.delivery_sub_zone_name || a.area_name, a.delivery_zone_name || a.governorate_name]
    .filter(Boolean)
    .join(', ');

/** Server message from an RTK Query error, if it sent one. */
function serverMessage(err: unknown): string | undefined {
  const data = (err as { data?: { message?: unknown; error?: unknown } } | undefined)?.data;
  const msg = data?.message || data?.error;
  return typeof msg === 'string' && msg ? msg : undefined;
}

export default function AddressesScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { t: tc } = useTranslation('common');
  const insets = useSafeAreaInsets();
  const signedIn = useIsSignedIn();

  const { data: addressData, isLoading, isError, refetch } = useGetAddressQuery(undefined, { skip: !signedIn });
  const { data: deliveryData } = useGetDeliveryLocationsQuery(undefined, { skip: !signedIn });

  const [addAddress] = useAddAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [initialValues, setInitialValues] = useState<FormValues>(EMPTY);
  const [picker, setPicker] = useState(false);

  const cities = sortedCities(deliveryData?.cities ?? []);
  const addresses = addressData?.data ?? [];

  const formik = useFormik<FormValues>({
    initialValues,
    enableReinitialize: true,
    validationSchema: Yup.object({
      label: Yup.string().trim().min(2, t('addresses.errors.label')).required(t('addresses.errors.label')),
      address: Yup.string().trim().min(5, t('addresses.errors.address')).required(t('addresses.errors.address')),
      cityId: Yup.string().required(t('addresses.errors.city')),
      building: Yup.string().trim().required(t('addresses.errors.building')),
      floor: Yup.string().trim().required(t('addresses.errors.floor')),
    }),
    onSubmit: async (values) => {
      // Web body: the city is the delivery zone; there is no sub-zone.
      const payload: AddressPayload = {
        label: values.label.trim(),
        address: values.address.trim(),
        building_number: values.building.trim(),
        floor: values.floor.trim(),
        apartment: values.apartment.trim() || null,
        is_default: values.isDefault,
        delivery_zone_id: values.cityId,
        delivery_sub_zone_id: null,
        zone_id: values.cityId,
        sub_zone_id: null,
      };
      try {
        if (editing) {
          await updateAddress({ id: editing.id, ...payload }).unwrap();
          Alert.alert(t('addresses.updated'));
        } else {
          await addAddress(payload).unwrap();
          Alert.alert(t('addresses.added'));
        }
        closeForm();
      } catch (err) {
        Alert.alert(serverMessage(err) ?? t('addresses.saveFailed'));
      }
    },
  });

  const selectedCity = cities.find((c) => c.zone_id === formik.values.cityId);

  const openAdd = () => {
    setEditing(null);
    setInitialValues(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (item: Address) => {
    setEditing(item);
    setInitialValues({
      label: item.label ?? '',
      address: item.address ?? '',
      cityId: item.delivery_zone_id ?? '',
      building: item.building_number ?? '',
      floor: item.floor ?? '',
      apartment: item.apartment ?? '',
      isDefault: !!item.is_default,
    });
    setFormOpen(true);
  };

  // True for a moment after the keyboard closes. A tap on the backdrop then was meant for the
  // keyboard, so it must not close the sheet.
  const keyboardJustHid = useRef(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardJustHid.current = true;
      clearTimeout(timer);
      timer = setTimeout(() => {
        keyboardJustHid.current = false;
      }, 600);
    });
    return () => {
      sub.remove();
      clearTimeout(timer);
    };
  }, []);

  function onBackdropPress() {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
      return;
    }
    if (keyboardJustHid.current) return;
    closeForm();
  }

  function closeForm() {
    Keyboard.dismiss();
    setFormOpen(false);
    setPicker(false);
    setEditing(null);
    setInitialValues(EMPTY);
    formik.resetForm({ values: EMPTY });
  }

  const confirmDelete = (id: string) => {
    Alert.alert(t('addresses.deleteTitle'), undefined, [
      { text: t('addresses.cancel'), style: 'cancel' },
      {
        text: t('addresses.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAddress(id).unwrap();
            Alert.alert(t('addresses.deleted'));
          } catch {
            Alert.alert(t('addresses.deleteFailed'));
          }
        },
      },
    ]);
  };

  const centered = (children: React.ReactNode) => (
    <SafeAreaView className="flex-1 bg-page">
      <BackHeader title={t('addresses.title')} />
      <View className="flex-1 items-center justify-center px-6">{children}</View>
    </SafeAreaView>
  );

  if (signedIn === null || (signedIn && isLoading)) {
    return centered(<ActivityIndicator size="large" color={colors.primary} />);
  }

  if (!signedIn) {
    return centered(
      <>
        <Ionicons name="location-outline" size={48} color={colors.iconMuted} />
        <Text className="mt-4 text-center text-base text-muted">{t('addresses.signInText')}</Text>
        <View className="mt-6 w-full">
          <Button title={t('account.signIn')} onPress={() => pushOnce('/sign-in')} />
        </View>
      </>,
    );
  }

  if (isError || !addressData) {
    return centered(
      <>
        <Text className="mb-4 text-center text-base text-muted">{tc('loadFailed')}</Text>
        <Button title={tc('retry')} variant="outline" onPress={() => { refetch(); }} />
      </>,
    );
  }

  const pickerItems = cities.map((c) => ({ key: c.zone_id as string, value: c.governorate_name || c.name }));
  const cityName = selectedCity ? selectedCity.governorate_name || selectedCity.name : '';

  const choose = (zoneId: string) => {
    formik.setFieldValue('cityId', zoneId);
    setPicker(false);
  };

  const fieldError = (name: keyof FormValues) =>
    formik.touched[name] && formik.errors[name] ? (
      <Text className="mt-1 text-sm text-danger">{formik.errors[name]}</Text>
    ) : null;

  const fieldLabel = (text: string, required = true) => (
    <Text className="mb-1 mt-4 text-sm font-medium text-ink">
      {text}
      {required ? <Text className="text-danger"> *</Text> : <Text className="text-muted"> ({tc('optional')})</Text>}
    </Text>
  );

  const textField = (name: 'label' | 'address' | 'building' | 'floor' | 'apartment', placeholder: string, numeric = false) => (
    <TextInput
      className="rounded-lg border border-line px-3 py-3 text-ink"
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      value={formik.values[name]}
      onChangeText={formik.handleChange(name)}
      onBlur={formik.handleBlur(name)}
      keyboardType={numeric ? 'numbers-and-punctuation' : 'default'}
    />
  );

  return (
    <SafeAreaView className="flex-1 bg-page">
      <BackHeader title={t('addresses.title')} />

      {addresses.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="location-outline" size={48} color={colors.iconMuted} />
          <Text className="mt-4 text-lg font-bold text-ink">{t('addresses.emptyTitle')}</Text>
          <Text className="mt-2 text-center text-muted">{t('addresses.emptyText')}</Text>
          <View className="mt-6 w-full">
            <Button title={t('addresses.add')} onPress={openAdd} />
          </View>
        </View>
      ) : (
        <ScrollView className="flex-1" contentContainerClassName="p-4 pb-24">
          {addresses.map((item) => (
            <View key={item.id} className="mb-3 rounded-xl border border-line bg-background p-4">
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <View className="flex-row flex-wrap items-center gap-2">
                    {item.label ? <Text className="font-bold text-ink">{item.label}</Text> : null}
                    {item.is_default ? (
                      <Text className="rounded-full bg-green-soft px-2 py-0.5 text-xs font-medium text-green">
                        {t('addresses.default')}
                      </Text>
                    ) : null}
                  </View>
                  <Text className="mt-1 text-sm text-muted">{fullAddress(item)}</Text>
                </View>
                <View className="flex-row">
                  <Pressable className="me-2 p-2" onPress={() => openEdit(item)} accessibilityLabel={t('addresses.change')}>
                    <Ionicons name="create-outline" size={20} color={colors.ink} />
                  </Pressable>
                  <Pressable className="p-2" onPress={() => confirmDelete(item.id)} accessibilityLabel={t('addresses.delete')}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {addresses.length > 0 ? (
        <Pressable
          className="absolute bottom-6 end-6 h-14 w-14 items-center justify-center rounded-full bg-primary"
          onPress={openAdd}
          accessibilityLabel={t('addresses.add')}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      ) : null}

      <Modal
        visible={formOpen}
        animationType="slide"
        transparent
        onRequestClose={closeForm}
      >
        {/* Android: the modal window already resizes for the keyboard, so only iOS needs padding. */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 justify-end"
        >
          {/* Tap outside: first hide the keyboard, a later tap closes the sheet. */}
          <Pressable className="absolute inset-0 bg-black/40" onPress={onBackdropPress} />
          <ScrollView
            className="max-h-[90%] grow-0 rounded-t-2xl bg-background"
            contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 20 }}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <View className="mb-4 h-1 w-10 self-center rounded-full bg-line" />
            <Text className="text-lg font-bold text-ink">
              {editing ? t('addresses.editTitle') : t('addresses.addAddress')}
            </Text>
            <Text className="mb-4 mt-1 text-sm text-muted">{t('addresses.formSubtitle')}</Text>

            {fieldLabel(t('addresses.fields.label'))}
            {textField('label', t('addresses.fields.labelPlaceholder'))}
            {fieldError('label')}

            {fieldLabel(t('addresses.fields.address'))}
            {textField('address', t('addresses.fields.addressPlaceholder'))}
            {fieldError('address')}

            {fieldLabel(t('addresses.fields.city'))}
            <Pressable
              className="flex-row items-center justify-between rounded-lg border border-line px-3 py-3"
              onPress={() => {
                Keyboard.dismiss();
                formik.setFieldTouched('cityId', true, false);
                setPicker(true);
              }}
            >
              <Text className={cityName ? 'text-ink' : 'text-muted'}>
                {cityName || (deliveryData ? t('addresses.select') : t('addresses.loading'))}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.muted} />
            </Pressable>
            {fieldError('cityId')}

            {fieldLabel(t('addresses.fields.building'))}
            {textField('building', t('addresses.fields.buildingPlaceholder'), true)}
            {fieldError('building')}

            <View className="flex-row gap-3">
              <View className="flex-1">
                {fieldLabel(t('addresses.fields.floor'))}
                {textField('floor', t('addresses.fields.floorPlaceholder'), true)}
                {fieldError('floor')}
              </View>
              <View className="flex-1">
                {fieldLabel(t('addresses.fields.apartment'), false)}
                {textField('apartment', t('addresses.fields.apartmentPlaceholder'), true)}
              </View>
            </View>

            <Pressable
              className="mt-4 flex-row items-center gap-2 py-1"
              onPress={() => formik.setFieldValue('isDefault', !formik.values.isDefault)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: formik.values.isDefault }}
            >
              <Ionicons
                name={formik.values.isDefault ? 'checkbox' : 'square-outline'}
                size={22}
                color={formik.values.isDefault ? colors.primary : colors.muted}
              />
              <Text className="text-sm text-ink">{t('addresses.fields.isDefault')}</Text>
            </Pressable>

            <View className="mt-6 flex-row gap-3">
              <View className="flex-1">
                <Button title={t('addresses.cancel')} variant="outline" onPress={closeForm} />
              </View>
              <View className="flex-1">
                <Button
                  title={t('addresses.save')}
                  onPress={() => formik.handleSubmit()}
                  loading={formik.isSubmitting}
                  disabled={formik.isSubmitting}
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {picker ? (
          <View className="absolute inset-0 justify-end">
            <Pressable className="absolute inset-0 bg-black/40" onPress={() => setPicker(false)} />
            <View className="h-1/2 rounded-t-2xl bg-background pt-4" style={{ paddingBottom: insets.bottom }}>
              <Text className="mb-2 px-5 text-lg font-bold text-ink">
                {t('addresses.fields.city')}
              </Text>
              {pickerItems.length === 0 ? (
                <Text className="px-5 py-4 text-muted">
                  {deliveryData ? t('addresses.noZones') : t('addresses.loading')}
                </Text>
              ) : (
                <FlashList
                  data={pickerItems}
                  keyExtractor={(item) => item.key}
                  renderItem={({ item }) => (
                    <Pressable className="border-b border-line px-5 py-4" onPress={() => choose(item.key)}>
                      <Text className={item.key === formik.values.cityId ? 'font-bold text-primary' : 'text-ink'}>
                        {item.value}
                      </Text>
                    </Pressable>
                  )}
                />
              )}
            </View>
          </View>
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}
