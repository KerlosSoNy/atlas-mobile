import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { SectionHeader, type SectionHeading } from './SectionHeader';
import { openLink } from './openLink';
import { useAddItem } from './useAddItem';
import { money } from './format';

export type SubjectCard = { id: string; name: string; href: string; icon: ImageSource | number; syllabus: string; levels: string[] };
export type Bundle = {
  title: string;
  description: string;
  price: number;
  items: { product_id: string; modifiers?: unknown; variations?: unknown }[];
};

function BundleCard({ bundle }: { bundle: Bundle }) {
  const { t } = useTranslation();
  const { add, state } = useAddItem();
  const label = state === 'adding' ? t('common.adding') : state === 'added' ? t('common.added') : state === 'error' ? t('common.failedToAddToCart') : t('home.ebooks.bundle.addBoth');
  return (
    <View className="mx-4 mt-4 gap-2 rounded-2xl bg-red-soft p-4">
      <Text className="text-xs font-semibold uppercase text-primary">{t('home.ebooks.bundle.eyebrow')}</Text>
      <Text className="text-base font-bold text-ink">{bundle.title}</Text>
      {bundle.description && bundle.description !== bundle.title ? <Text className="text-sm text-muted">{bundle.description}</Text> : null}
      <View className="mt-1 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-ink">{t('home.ebooks.bundle.price', { amount: money(bundle.price) })}</Text>
        <Pressable disabled={state === 'adding'} onPress={() => add(bundle.items)} className={state === 'added' ? 'rounded-full bg-secondary px-4 py-2' : 'rounded-full bg-primary px-4 py-2'}>
          <Text className="text-xs font-semibold text-white">{label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SubjectsRow({ heading, subjects, bundle }: { heading?: SectionHeading; subjects: SubjectCard[]; bundle?: Bundle | null }) {
  const { t } = useTranslation();
  if (!subjects.length && !bundle) return null;
  return (
    <View className="py-5">
      <SectionHeader heading={heading} fallbackTitle={t('home.ebooks.subjectsTitle')} />
      <FlatList
        horizontal
        data={subjects}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable onPress={() => openLink(item.href)} className="w-[140px] items-center gap-2 rounded-2xl border border-line bg-surface p-3">
            <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-page">
              <Image source={item.icon} style={{ width: 40, height: 40 }} contentFit="contain" />
            </View>
            <Text className="text-center text-sm font-semibold text-ink" numberOfLines={1}>{item.name}</Text>
            {item.syllabus ? <Text className="text-center text-[11px] text-muted" numberOfLines={1}>{t('home.ebooks.syllabus', { code: item.syllabus })}</Text> : null}
            {item.levels.length ? <Text className="text-center text-[11px] text-muted" numberOfLines={1}>{item.levels.join(' · ')}</Text> : null}
          </Pressable>
        )}
      />
      {bundle ? <BundleCard bundle={bundle} /> : null}
    </View>
  );
}
