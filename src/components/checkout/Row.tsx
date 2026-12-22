import { Text, View } from 'react-native';

export function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className={bold ? 'font-bold text-ink' : 'text-sm text-muted'}>{label}</Text>
      <Text className={bold ? 'text-lg font-bold text-ink' : 'text-sm text-ink'}>{value}</Text>
    </View>
  );
}
