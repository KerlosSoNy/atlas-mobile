import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert, Pressable, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { pushOnce } from '@/lib/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { AddressCard } from '@/components/addresses/AddressCard';
import { AddressFormSheet } from '@/components/addresses/AddressFormSheet';
import { EMPTY, serverMessage, toFormValues, type FormValues } from '@/components/addresses/addressForm';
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
export default function AddressesScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { t: tc } = useTranslation('common');
  const signedIn = useIsSignedIn();

  const { data: addressData, isLoading, isError, refetch } = useGetAddressQuery(undefined, { skip: !signedIn });
  const { data: deliveryData } = useGetDeliveryLocationsQuery(undefined, { skip: !signedIn });

  const [addAddress] = useAddAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [initialValues, setInitialValues] = useState<FormValues>(EMPTY);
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


  const openAdd = () => {
    setEditing(null);
    setInitialValues(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (item: Address) => {
    setEditing(item);
    setInitialValues(toFormValues(item));
    setFormOpen(true);
  };

  function closeForm() {
    Keyboard.dismiss();
    setFormOpen(false);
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
            <AddressCard key={item.id} item={item} onEdit={openEdit} onDelete={confirmDelete} />
          ))}
        </ScrollView>
      )}

      {addresses.length > 0 ? (
        <Pressable
          className="absolute bottom-6 end-6 h-14 w-14 items-center justify-center rounded-full bg-primary"
          onPress={openAdd}
          accessibilityLabel={t('addresses.add')}
        >
          <Ionicons name="add" size={28} color={colors.onPrimary} />
        </Pressable>
      ) : null}

      <AddressFormSheet
        visible={formOpen}
        isEditing={!!editing}
        formik={formik}
        cities={pickerItems}
        citiesLoaded={!!deliveryData}
        onClose={closeForm}
      />
    </SafeAreaView>
  );
}
