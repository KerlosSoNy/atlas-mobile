import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, Modal, TextInput, Keyboard, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/Button';
import { useThemeColors } from '@/lib/theme';
import type { AddressFormik, FormValues } from './addressForm';
import { CityPicker, type CityItem } from './CityPicker';

type Props = {
  visible: boolean;
  isEditing: boolean;
  formik: AddressFormik;
  cities: CityItem[];
  /** True once the delivery locations have loaded. */
  citiesLoaded: boolean;
  onClose: () => void;
};

type TextFieldName = 'label' | 'address' | 'building' | 'floor' | 'apartment';

/** Add / edit address form in a bottom sheet, with the city picker over it. */
export function AddressFormSheet({ visible, isEditing, formik, cities, citiesLoaded, onClose }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { t: tc } = useTranslation('common');
  const insets = useSafeAreaInsets();
  const [picker, setPicker] = useState(false);

  const close = () => {
    setPicker(false);
    onClose();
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
    close();
  }

  const selected = cities.find((c) => c.key === formik.values.cityId);
  const cityName = selected?.value ?? '';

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

  const textField = (name: TextFieldName, placeholder: string, numeric = false) => (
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
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      {/* Android: the modal window already resizes for the keyboard, so only iOS needs padding. */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-end">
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
            {isEditing ? t('addresses.editTitle') : t('addresses.addAddress')}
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
              {cityName || (citiesLoaded ? t('addresses.select') : t('addresses.loading'))}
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
              <Button title={t('addresses.cancel')} variant="outline" onPress={close} />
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
        <CityPicker
          items={cities}
          selectedKey={formik.values.cityId}
          loaded={citiesLoaded}
          onChoose={choose}
          onClose={() => setPicker(false)}
        />
      ) : null}
    </Modal>
  );
}
