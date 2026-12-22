import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { FlashList } from '@shopify/flash-list';

export type CityItem = { key: string; value: string };

type Props = {
  items: CityItem[];
  selectedKey: string;
  loaded: boolean;
  onChoose: (key: string) => void;
  onClose: () => void;
};

/** Bottom sheet with the delivery cities, shown over the address form. */
export function CityPicker({ items, selectedKey, loaded, onChoose, onClose }: Props) {
  const { t } = useTranslation('dashboard');
  const insets = useSafeAreaInsets();

  return (
    <View className="absolute inset-0 justify-end">
      <Pressable className="absolute inset-0 bg-black/40" onPress={onClose} />
      <View className="h-1/2 rounded-t-2xl bg-background pt-4" style={{ paddingBottom: insets.bottom }}>
        <Text className="mb-2 px-5 text-lg font-bold text-ink">{t('addresses.fields.city')}</Text>
        {items.length === 0 ? (
          <Text className="px-5 py-4 text-muted">{loaded ? t('addresses.noZones') : t('addresses.loading')}</Text>
        ) : (
          <FlashList
            data={items}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <Pressable className="border-b border-line px-5 py-4" onPress={() => onChoose(item.key)}>
                <Text className={item.key === selectedKey ? 'font-bold text-primary' : 'text-ink'}>{item.value}</Text>
              </Pressable>
            )}
          />
        )}
      </View>
    </View>
  );
}
