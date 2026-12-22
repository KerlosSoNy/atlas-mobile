import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { type FilterDef, type SearchParams, paramList, paramOne } from '@/lib/thecoins/listing';
import { useThemeColors } from '@/lib/theme';

/** The keys a filter group writes to the URL. */
export function filterKeys(def: FilterDef): string[] {
  if (def.kind === 'range') return [`${def.param}_min`, `${def.param}_max`];
  if (def.kind === 'flags') return def.options.map((o) => o.value);
  return [def.param];
}

type Draft = Record<string, string | undefined>;

function draftFrom(filters: FilterDef[], params: SearchParams): Draft {
  const d: Draft = {};
  for (const f of filters) for (const k of filterKeys(f)) d[k] = paramOne(params, k);
  return d;
}

/** Full-screen filter sheet built from the store's filters[]; applies all picks at once. */
export function FilterSheet({
  visible,
  filters,
  params,
  onClose,
  onApply,
}: {
  visible: boolean;
  filters: FilterDef[];
  params: SearchParams;
  onClose: () => void;
  onApply: (changes: Draft) => void;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Draft>({});
  // Reset the draft from the params each time the sheet opens.
  const [wasVisible, setWasVisible] = useState(false);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft(draftFrom(filters, params));
  }

  const toggle = (f: FilterDef, value: string) => {
    if (f.kind === 'flags') {
      setDraft((d) => ({ ...d, [value]: d[value] === 'true' ? undefined : 'true' }));
      return;
    }
    setDraft((d) => {
      const current = paramList(d, f.param);
      let next: string[];
      if (f.single) next = current[0] === value ? [] : [value];
      else next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...d, [f.param]: next.length ? next.join(',') : undefined };
    });
  };

  const isOn = (f: FilterDef, value: string) =>
    f.kind === 'flags' ? draft[value] === 'true' : paramList(draft, f.param).includes(value);

  const clearAll = () => {
    const d: Draft = {};
    for (const f of filters) for (const k of filterKeys(f)) d[k] = undefined;
    setDraft(d);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-page">
        <View className="flex-row items-center justify-between border-b border-line px-4 py-3">
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('catalog.filterDrawer.close')} hitSlop={8}>
            <Ionicons name="close" size={24} color={colors.ink} />
          </Pressable>
          <Text className="text-lg font-bold text-ink">{t('catalog.filterDrawer.title')}</Text>
          <Pressable onPress={clearAll} accessibilityRole="button" hitSlop={8}>
            <Text className="font-semibold text-primary">{t('catalog.clear')}</Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1" contentContainerClassName="gap-6 p-4">
          {filters.map((f) => (
            <View key={f.param} className="gap-3">
              <Text className="text-base font-bold text-ink">{f.label}</Text>
              {f.kind === 'range' ? (
                <View className="flex-row items-center gap-3">
                  {(['min', 'max'] as const).map((end) => {
                    const key = `${f.param}_${end}`;
                    return (
                      <TextInput
                        key={key}
                        value={draft[key] ?? ''}
                        onChangeText={(v) => setDraft((d) => ({ ...d, [key]: v.replace(/[^0-9.]/g, '') || undefined }))}
                        placeholder={`${t(`catalog.range.${end}`)}${f[end] != null ? ` (${f[end]})` : ''}`}
                        keyboardType="numeric"
                        className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-ink"
                      />
                    );
                  })}
                </View>
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  {f.options.map((o) => {
                    const on = isOn(f, o.value);
                    return (
                      <Pressable
                        key={o.value}
                        onPress={() => toggle(f, o.value)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        className={`rounded-full border px-4 py-2 ${on ? 'border-primary bg-primary' : 'border-line bg-surface'}`}
                      >
                        <Text className={on ? 'font-semibold text-white' : 'text-ink'}>{o.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ))}
        </ScrollView>

        <View className="border-t border-line p-4">
          <Pressable onPress={() => onApply(draft)} accessibilityRole="button" className="items-center rounded-full bg-primary py-3">
            <Text className="font-semibold text-white">{t('catalog.range.apply')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
