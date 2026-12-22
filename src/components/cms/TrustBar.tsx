import React from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/lib/theme';

export type TrustItem = { icon: string; title: string; description: string };

const isUrl = (s: string) => /^https?:\/\//i.test(s);

/** CMS "features" stats-counter → a grid of trust points. */
export function TrustBar({ items }: { items: TrustItem[] }) {
  const colors = useThemeColors();
  if (!items.length) return null;
  return (
    <View className="flex-row flex-wrap justify-between gap-y-3 px-4 py-5">
      {items.map((item, i) => (
        <View key={i} className="w-[48%] gap-1 rounded-2xl bg-surface p-3">
          <View className="h-9 w-9 items-center justify-center rounded-full bg-red-soft">
            {isUrl(item.icon) ? (
              <Image source={{ uri: item.icon }} style={{ width: 20, height: 20 }} contentFit="contain" />
            ) : (
              <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
            )}
          </View>
          <Text className="text-sm font-semibold text-ink" numberOfLines={2}>{item.title}</Text>
          {item.description ? <Text className="text-xs text-muted" numberOfLines={3}>{item.description}</Text> : null}
        </View>
      ))}
    </View>
  );
}
