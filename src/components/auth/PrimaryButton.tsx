import { ActivityIndicator, Pressable, Text, View } from 'react-native';

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const off = loading || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={off}
      className={`h-12 flex-row items-center justify-center rounded-xl bg-primary ${off ? 'opacity-60' : ''}`}
    >
      {loading ? <View className="me-2"><ActivityIndicator color="#FFFFFF" /></View> : null}
      <Text className="text-base font-semibold text-white">{label}</Text>
    </Pressable>
  );
}
