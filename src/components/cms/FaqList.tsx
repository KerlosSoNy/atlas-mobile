import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SectionHeader } from './SectionHeader';
import { openLink } from './openLink';
import { useThemeColors } from '@/lib/theme';

export type Faq = {
  eyebrow?: string;
  title?: string;
  stillUnsure?: string;
  cta?: { label: string; href: string };
  items: { question: string; answer: string }[];
};

export function FaqList({ faq }: { faq: Faq }) {
  const colors = useThemeColors();
  const [open, setOpen] = useState<number | null>(0);
  if (!faq.items.length) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={{ eyebrow: faq.eyebrow, title: faq.title }} />
      <View className="gap-2 px-4">
        {faq.items.map((item, i) => (
          <View key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
            <Pressable onPress={() => setOpen(open === i ? null : i)} className="flex-row items-center justify-between gap-3 p-4">
              <Text className="flex-1 text-sm font-semibold text-ink">{item.question}</Text>
              <Ionicons name={open === i ? 'remove' : 'add'} size={18} color={colors.primary} />
            </Pressable>
            {open === i ? <Text className="px-4 pb-4 text-sm leading-5 text-muted">{item.answer}</Text> : null}
          </View>
        ))}
      </View>
      {faq.stillUnsure || faq.cta ? (
        <View className="mx-4 mt-4 flex-row items-center justify-between gap-3 rounded-xl bg-green-soft p-4">
          {faq.stillUnsure ? <Text className="flex-1 text-sm text-ink">{faq.stillUnsure}</Text> : <View className="flex-1" />}
          {faq.cta?.href ? (
            <Pressable onPress={() => openLink(faq.cta?.href)} className="rounded-full bg-secondary px-4 py-2">
              <Text className="text-xs font-semibold text-white">{faq.cta.label}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
