import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';

export function PickerList<T>({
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
