import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/lib/theme';

export function RadioCard({ checked, onPress, title, text }: { checked: boolean; onPress: () => void; title: string; text?: string }) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-md border bg-background px-4 py-3 ${checked ? 'border-ink' : 'border-line'}`}
      accessibilityRole="radio"
      accessibilityState={{ checked }}
    >
      <Ionicons name={checked ? 'radio-button-on' : 'radio-button-off'} size={20} color={checked ? colors.ink : colors.muted} />
      <View className="flex-1">
        <Text className="font-semibold text-ink">{title}</Text>
        {text ? <Text className="text-xs text-muted">{text}</Text> : null}
      </View>
    </Pressable>
  );
}
