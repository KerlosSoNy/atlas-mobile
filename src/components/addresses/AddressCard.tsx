import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

import type { Address } from '@/types';
import { useThemeColors } from '@/lib/theme';
import { fullAddress } from './addressForm';

type Props = {
  item: Address;
  onEdit: (item: Address) => void;
  onDelete: (id: string) => void;
};

export function AddressCard({ item, onEdit, onDelete }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');

  return (
    <View className="mb-3 rounded-xl border border-line bg-background p-4">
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
          <Pressable className="me-2 p-2" onPress={() => onEdit(item)} accessibilityLabel={t('addresses.change')}>
            <Ionicons name="create-outline" size={20} color={colors.ink} />
          </Pressable>
          <Pressable className="p-2" onPress={() => onDelete(item.id)} accessibilityLabel={t('addresses.delete')}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
