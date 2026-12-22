import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { openLink } from './openLink';
import { useThemeColors } from '@/lib/theme';

export type SectionHeading = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  viewAll?: { href: string; label: string };
};

/** A home section's heading: eyebrow, title, subtitle and an optional "View all" link (all from the CMS). */
export function SectionHeader({ heading, fallbackTitle }: { heading?: SectionHeading; fallbackTitle?: string }) {
  const colors = useThemeColors();
  const { i18n } = useTranslation();
  const rtl = i18n.language === 'ar';
  const title = heading?.title || fallbackTitle;
  if (!heading && !title) return null;
  return (
    <View className="mb-3 px-4">
      {heading?.eyebrow ? (
        <Text className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">{heading.eyebrow}</Text>
      ) : null}
      <View className="flex-row items-end justify-between gap-3">
        {title ? <Text className="flex-1 text-xl font-bold text-ink">{title}</Text> : <View className="flex-1" />}
        {heading?.viewAll ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => openLink(heading.viewAll?.href)}
            className="flex-row items-center gap-1"
            hitSlop={8}
          >
            <Text className="text-sm font-semibold text-primary">{heading.viewAll.label}</Text>
            <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={14} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
      {heading?.subtitle ? <Text className="mt-1 text-sm text-muted">{heading.subtitle}</Text> : null}
    </View>
  );
}
