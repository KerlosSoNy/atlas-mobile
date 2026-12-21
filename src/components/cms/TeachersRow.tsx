import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { openLink } from './openLink';

export type TeacherCard = { id: string; name: string; subject: string; levels: string; booksCount: number; image: string | null; href: string };

export function TeachersRow({ heading, teachers }: { heading?: SectionHeading; teachers: TeacherCard[] }) {
  const { t } = useTranslation();
  if (!teachers.length) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={heading} fallbackTitle={t('home.teachers.title')} />
      <FlatList
        horizontal
        data={teachers}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable onPress={() => openLink(item.href)} className="w-[150px] items-center gap-1 rounded-2xl border border-line bg-surface p-3">
            <View className="mb-1 h-20 w-20 overflow-hidden rounded-full bg-page">
              {item.image ? <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : null}
            </View>
            <Text className="text-center text-sm font-semibold text-ink" numberOfLines={1}>{item.name}</Text>
            {item.subject ? <Text className="text-center text-[11px] text-muted" numberOfLines={1}>{item.subject}</Text> : null}
            {item.levels ? <Text className="text-center text-[11px] text-muted" numberOfLines={1}>{item.levels}</Text> : null}
            <Text className="text-xs font-semibold text-primary">{t('home.teachers.books', { count: item.booksCount })}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
