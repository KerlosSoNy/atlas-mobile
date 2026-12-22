import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <View className="mt-4">
      <Text className="mb-1.5 font-semibold text-ink">{label}</Text>
      {children}
      {error ? <Text className="mt-1 text-sm text-primary">{error}</Text> : null}
      {hint ? <Text className="mt-1 text-xs text-muted">{hint}</Text> : null}
    </View>
  );
}
