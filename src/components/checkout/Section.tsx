import React from 'react';
import { Text, View } from 'react-native';

export function Section({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <View>
        <Text className="text-base font-bold text-ink">{title}</Text>
        {text ? <Text className="text-sm text-muted">{text}</Text> : null}
      </View>
      {children}
    </View>
  );
}
