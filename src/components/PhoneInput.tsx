import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { ChevronDown, Search, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';
import {
  DEFAULT_COUNTRY,
  callingCodeOf,
  countryFlag,
  getPhoneCountries,
  joinPhone,
  splitPhone,
  type CountryCode,
  type PhoneCountry,
} from '@/lib/phone';

interface PhoneInputProps {
  /** E.164 value (`+201012345678`) or ''. */
  value: string;
  /** Called with the E.164 value, or '' when the number is empty. */
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  placeholder?: string;
  error?: string;
  editable?: boolean;
  defaultCountry?: CountryCode;
}

/** Phone number field with a country picker for every country. Outputs E.164. */
export function PhoneInput({
  value,
  onChangeText,
  onBlur,
  label,
  placeholder,
  error,
  editable = true,
  defaultCountry = DEFAULT_COUNTRY,
}: PhoneInputProps) {
  const { t, i18n } = useTranslation('phoneInput');
  const colors = useThemeColors();
  const initial = useMemo(() => splitPhone(value, defaultCountry), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [country, setCountry] = useState<CountryCode>(initial.country);
  const [national, setNational] = useState(initial.national);
  const [open, setOpen] = useState(false);
  const lastEmitted = useRef(value);

  // Follow outside changes (prefill, reset) without fighting the user's typing.
  useEffect(() => {
    if (value === lastEmitted.current) return;
    lastEmitted.current = value;
    const next = splitPhone(value, country);
    setCountry(next.country);
    setNational(next.national);
  }, [value, country]);

  const emit = (c: CountryCode, n: string) => {
    const next = joinPhone(c, n);
    lastEmitted.current = next;
    onChangeText(next);
  };

  const onNumberChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 15);
    setNational(digits);
    emit(country, digits);
  };

  const onSelect = (c: CountryCode) => {
    setCountry(c);
    setOpen(false);
    emit(c, national);
  };

  return (
    <View>
      {label ? <Text className="mb-1.5 text-start text-sm font-medium text-ink">{label}</Text> : null}
      {/* Phone numbers always read left to right, also in Arabic. */}
      <View
        style={{ direction: 'ltr' }}
        className={`h-12 flex-row items-center overflow-hidden rounded-xl border bg-background ${
          error ? 'border-danger' : 'border-line'
        }`}
      >
        <Pressable
          onPress={() => editable && setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('selectCountry')}
          // The row is forced LTR, so a physical right border is correct here.
          className="h-full flex-row items-center gap-1 border-r border-line px-3"
        >
          <Text className="text-lg">{countryFlag(country)}</Text>
          <Text className="text-base text-ink">+{callingCodeOf(country)}</Text>
          <ChevronDown size={16} color={colors.iconMuted} />
        </Pressable>
        <TextInput
          value={national}
          onChangeText={onNumberChange}
          onBlur={onBlur}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor={colors.iconMuted}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          className="h-full flex-1 px-3 text-base text-ink"
          style={{ textAlign: 'left', writingDirection: 'ltr' }}
        />
      </View>
      {error ? <Text className="mt-1 text-start text-sm text-danger">{error}</Text> : null}

      <CountryPicker
        visible={open}
        selected={country}
        lang={i18n.language}
        onSelect={onSelect}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

interface CountryPickerProps {
  visible: boolean;
  selected: CountryCode;
  lang: string;
  onSelect: (code: CountryCode) => void;
  onClose: () => void;
}

function CountryPicker({ visible, selected, lang, onSelect, onClose }: CountryPickerProps) {
  const { t } = useTranslation('phoneInput');
  const colors = useThemeColors();
  const [query, setQuery] = useState('');
  const all = useMemo(() => getPhoneCountries(lang), [lang]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) return all;
    return all.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.callingCode.startsWith(q),
    );
  }, [all, query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  const renderItem = ({ item }: { item: PhoneCountry }) => {
    const active = item.code === selected;
    return (
      <Pressable
        onPress={() => {
          setQuery('');
          onSelect(item.code);
        }}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        className={`flex-row items-center gap-3 border-b border-line px-4 py-3 ${active ? 'bg-surface' : ''}`}
      >
        <Text className="text-xl">{item.flag}</Text>
        <Text className={`flex-1 text-start text-base ${active ? 'font-semibold text-primary' : 'text-ink'}`} numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="text-base text-muted" style={{ writingDirection: 'ltr' }}>
          +{item.callingCode}
        </Text>
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-page">
        <View className="flex-row items-center justify-between border-b border-line px-4 py-3">
          <Text className="text-lg font-bold text-ink">{t('selectCountry')}</Text>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={8}>
            <X size={22} color={colors.ink} />
          </Pressable>
        </View>
        <View className="px-4 py-3">
          <View className="h-11 flex-row items-center gap-2 rounded-xl border border-line bg-background px-3">
            <Search size={18} color={colors.iconMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('searchCountry')}
              placeholderTextColor={colors.iconMuted}
              autoCorrect={false}
              autoCapitalize="none"
              className="h-full flex-1 text-start text-base text-ink"
            />
          </View>
        </View>
        <FlashList
          data={list}
          keyExtractor={(c) => c.code}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          extraData={selected}
          ListEmptyComponent={
            <Text className="p-6 text-center text-base text-muted">{t('noCountries')}</Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}
