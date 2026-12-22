import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useThemeColors } from '@/lib/theme';

export function CheckRow({ checked, onToggle, label, error }: { checked: boolean; onToggle: () => void; label: string; error?: string }) {
  const colors = useThemeColors();
  return (
    <View className="gap-1">
      <Pressable onPress={onToggle} className="flex-row items-start gap-3" accessibilityRole="checkbox" accessibilityState={{ checked }}>
        <View
          className={`size-6 items-center justify-center rounded ${checked ? 'bg-primary' : `border ${error ? 'border-primary' : 'border-line'} bg-background`}`}
        >
          {checked ? <Ionicons name="checkmark" size={16} color={colors.onPrimary} /> : null}
        </View>
        <Text className="flex-1 text-[12px] text-ink">{label}</Text>
      </Pressable>
      {error ? <Text className="ms-9 text-xs text-primary">{error}</Text> : null}
    </View>
  );
}
