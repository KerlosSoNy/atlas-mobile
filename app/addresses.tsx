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
} from '@/redux/slices/AddressesSlice';
import { sortedCities, subZonesOf } from '@/lib/delivery';
import type { Address } from '@/types';
import { useThemeColors } from '@/lib/theme';

type FormValues = { address: string; city: string; zone: string };
type PickerKind = 'city' | 'zone' | null;

const EMPTY: FormValues = { address: '', city: '', zone: '' };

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
  const [picker, setPicker] = useState<PickerKind>(null);

  const cities = sortedCities(deliveryData?.cities ?? []);
  const addresses = addressData?.data ?? [];

  const formik = useFormik<FormValues>({
    initialValues,
    enableReinitialize: true,
    validationSchema: Yup.object({
      address: Yup.string().trim().required(t('addresses.errors.address')),
      city: Yup.string().required(t('addresses.errors.city')),
      zone: Yup.string().required(t('addresses.errors.zone')),
    }),
    onSubmit: async (values) => {
      const payload = { address: values.address.trim(), city: values.city, delivery_zone_name: values.zone };
      try {
        if (editing) {
          await updateAddress({ id: editing.id, ...payload }).unwrap();
          Alert.alert(t('addresses.updated'));
        } else {
          await addAddress(payload).unwrap();
          Alert.alert(t('addresses.added'));
        }
        closeForm();
      } catch {
        Alert.alert(t('addresses.saveFailed'));
      }
    },
  });

  const selectedCity = cities.find((c) => c.name === formik.values.city);
  const zones = selectedCity ? subZonesOf(selectedCity) : [];

  const openAdd = () => {
    setEditing(null);
    setInitialValues(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (item: Address) => {
    setEditing(item);
    setInitialValues({ address: item.address ?? '', city: item.city ?? '', zone: item.delivery_zone_name ?? '' });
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
    setPicker(null);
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

  const pickerItems =
    picker === 'city'
      ? cities.map((c) => ({ key: c.name, value: c.name }))
      : zones.map((z) => {
          const value = z.sub_zone_name ?? z.zone_name;
          return { key: String(z.sub_zone_id ?? value), value };
        });

  const choose = (value: string) => {
    if (picker === 'city') {
      formik.setFieldValue('city', value);
      formik.setFieldValue('zone', '');
    } else {
      formik.setFieldValue('zone', value);
    }
    setPicker(null);
  };

  const fieldError = (name: keyof FormValues) =>
    formik.touched[name] && formik.errors[name] ? (
      <Text className="mt-1 text-sm text-danger">{formik.errors[name]}</Text>
    ) : null;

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
                  {item.is_default ? (
                    <Text className="mb-1 self-start rounded bg-green-soft px-2 py-0.5 text-xs text-secondary">
                      {t('addresses.default')}
                    </Text>
                  ) : null}
                  {item.label ? <Text className="font-bold text-ink">{item.label}</Text> : null}
                  <Text className="mt-1 text-ink">{item.address}</Text>
                  <Text className="mt-1 text-sm text-muted">
                    {[item.city, item.delivery_zone_name].filter(Boolean).join(' · ')}
                  </Text>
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

            <Text className="mb-1 text-sm font-medium text-ink">{t('addresses.fields.address')}</Text>
            <TextInput
              className="rounded-lg border border-line px-3 py-3 text-ink"
              placeholder={t('addresses.fields.addressPlaceholder')}
              placeholderTextColor={colors.muted}
              value={formik.values.address}
              onChangeText={formik.handleChange('address')}
              onBlur={formik.handleBlur('address')}
            />
            {fieldError('address')}

            <Text className="mb-1 mt-4 text-sm font-medium text-ink">{t('addresses.fields.city')}</Text>
            <Pressable
              className="flex-row items-center justify-between rounded-lg border border-line px-3 py-3"
              onPress={() => {
                Keyboard.dismiss();
                formik.setFieldTouched('city', true, false);
                setPicker('city');
              }}
            >
              <Text className={formik.values.city ? 'text-ink' : 'text-muted'}>
                {formik.values.city || (deliveryData ? t('addresses.select') : t('addresses.loading'))}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.muted} />
            </Pressable>
            {fieldError('city')}

            <Text className="mb-1 mt-4 text-sm font-medium text-ink">{t('addresses.fields.zone')}</Text>
            <Pressable
              className="flex-row items-center justify-between rounded-lg border border-line px-3 py-3"
              disabled={!selectedCity}
              onPress={() => {
                Keyboard.dismiss();
                formik.setFieldTouched('zone', true, false);
                setPicker('zone');
              }}
            >
              <Text className={formik.values.zone ? 'text-ink' : 'text-muted'}>
                {formik.values.zone || t('addresses.select')}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.muted} />
            </Pressable>
            {fieldError('zone')}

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
            <Pressable className="absolute inset-0 bg-black/40" onPress={() => setPicker(null)} />
            <View className="h-1/2 rounded-t-2xl bg-background pt-4" style={{ paddingBottom: insets.bottom }}>
              <Text className="mb-2 px-5 text-lg font-bold text-ink">
                {picker === 'city' ? t('addresses.fields.city') : t('addresses.fields.zone')}
              </Text>
              {pickerItems.length === 0 ? (
                <Text className="px-5 py-4 text-muted">
                  {picker === 'city' ? t('addresses.loading') : t('addresses.noZones')}
                </Text>
              ) : (
                <FlashList
                  data={pickerItems}
                  keyExtractor={(item) => item.key}
                  renderItem={({ item }) => (
                    <Pressable className="border-b border-line px-5 py-4" onPress={() => choose(item.value)}>
                      <Text className="text-ink">{item.value}</Text>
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
