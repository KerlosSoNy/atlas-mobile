import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { CopyType } from '@/lib/copyType';
import { FaqList, type Faq } from './FaqList';
import { openLink } from './openLink';
import { useThemeColors } from '@/lib/theme';

/** Sections of the About, Compare and Print pages. Every string comes from the CMS widget. */

function Eyebrow({ text }: { text?: string }) {
  return text ? <Text className="text-xs font-semibold uppercase tracking-wider text-primary">{text}</Text> : null;
}

function Title({ text }: { text?: string }) {
  return text ? <Text className="text-xl font-bold text-ink">{text}</Text> : null;
}

const isUrl = (s: string) => /^https?:\/\//.test(s);

function Icon({ icon }: { icon: string }) {
  const colors = useThemeColors();
  return (
    <View className="h-10 w-10 items-center justify-center rounded-full bg-red-soft">
      {isUrl(icon) ? (
        <Image source={{ uri: icon }} style={{ width: 22, height: 22 }} contentFit="contain" />
      ) : (
        <Ionicons name="star-outline" size={20} color={colors.primary} />
      )}
    </View>
  );
}

export function AboutHero({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <View className="gap-2 bg-surface px-4 py-8">
      <Eyebrow text={eyebrow} />
      <Text className="text-3xl font-bold leading-9 text-ink">{title}</Text>
    </View>
  );
}

export type StoryStep = { year: string; title: string; text: string };

export function OurStory({ title, steps }: { title: string; steps: StoryStep[] }) {
  return (
    <View className="gap-4 px-4 py-6">
      <Title text={title} />
      {steps.map((s, i) => (
        <View key={i} className="flex-row gap-3">
          <View className="items-center">
            <View className="h-3 w-3 rounded-full bg-primary" />
            {i < steps.length - 1 ? <View className="w-px flex-1 bg-line" /> : null}
          </View>
          <View className="flex-1 gap-1 pb-4">
            {s.year ? <Text className="text-xs font-semibold text-primary">{s.year}</Text> : null}
            <Text className="text-base font-semibold text-ink">{s.title}</Text>
            {s.text ? <Text className="text-sm leading-5 text-muted">{s.text}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

export type ValueCard = { icon: string; title: string; text: string };

export function Values({ eyebrow, title, cards }: { eyebrow?: string; title?: string; cards: ValueCard[] }) {
  return (
    <View className="gap-3 px-4 py-6">
      <Eyebrow text={eyebrow} />
      <Title text={title} />
      {cards.map((c, i) => (
        <View key={i} className="flex-row gap-3 rounded-2xl bg-surface p-4">
          <Icon icon={c.icon} />
          <View className="flex-1 gap-1">
            <Text className="text-base font-semibold text-ink">{c.title}</Text>
            {c.text ? <Text className="text-sm leading-5 text-muted">{c.text}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

export function AppDownload(p: { chip?: string; title: string; text?: string; googlePlayUrl: string; appStoreUrl: string }) {
  const colors = useThemeColors();
  const stores = [
    { url: p.appStoreUrl, icon: 'logo-apple' as const, label: 'App Store' },
    { url: p.googlePlayUrl, icon: 'logo-google-playstore' as const, label: 'Google Play' },
  ].filter((s) => s.url);
  return (
    <View className="mx-4 my-6 gap-3 rounded-3xl bg-ink p-5">
      {p.chip ? <Text className="self-start rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">{p.chip}</Text> : null}
      <Text className="text-xl font-bold text-background">{p.title}</Text>
      {p.text ? <Text className="text-sm leading-5 text-background/80">{p.text}</Text> : null}
      <View className="flex-row gap-2">
        {stores.map((s) => (
          <Pressable key={s.label} onPress={() => openLink(s.url)} className="flex-row items-center gap-2 rounded-xl bg-background px-3 py-2">
            <Ionicons name={s.icon} size={18} color={colors.ink} />
            <Text className="text-sm font-semibold text-ink">{s.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function OurMessage(p: { title: string; subtitle?: string; paragraphs: string[]; closing?: string; signature?: string }) {
  return (
    <View className="gap-3 px-4 py-6">
      <Title text={p.title} />
      {p.subtitle ? <Text className="text-base font-medium text-muted">{p.subtitle}</Text> : null}
      {p.paragraphs.map((t, i) => (
        <Text key={i} className="text-sm leading-6 text-ink">{t}</Text>
      ))}
      {p.closing ? <Text className="text-sm text-ink">{p.closing}</Text> : null}
      {p.signature ? <Text className="text-base font-semibold italic text-primary">{p.signature}</Text> : null}
    </View>
  );
}

export type CompareColumn = {
  copyType: CopyType;
  title: string;
  browse?: { label: string; href: string };
  rows: { label: string; value: string }[];
};

export type Compare = {
  title: string;
  subtitle?: string;
  columns: CompareColumn[];
  parent?: { eyebrow?: string; title: string; steps: string[]; cta?: string };
  faq?: Faq;
};

export function CompareSection({ content }: { content: Compare }) {
  return (
    <View className="gap-4 py-6">
      <View className="gap-1 px-4">
        <Title text={content.title} />
        {content.subtitle ? <Text className="text-sm text-muted">{content.subtitle}</Text> : null}
      </View>
      {content.columns.map((c, i) => {
        const soft = c.copyType === 'soft';
        return (
          <View key={i} className={`mx-4 gap-2 rounded-2xl p-4 ${soft ? 'bg-soft-copy-bg' : 'bg-hard-copy-bg'}`}>
            <Text className={`text-lg font-bold ${soft ? 'text-soft-copy' : 'text-hard-copy'}`}>{c.title}</Text>
            {c.rows.map((r, j) => (
              <View key={j} className="flex-row justify-between gap-3 border-b border-line py-2">
                <Text className="flex-1 text-sm text-muted">{r.label}</Text>
                <Text className="flex-1 text-end text-sm font-medium text-ink">{r.value}</Text>
              </View>
            ))}
            {c.browse ? (
              <Pressable onPress={() => openLink(c.browse!.href)} className="mt-1 items-center rounded-xl bg-background py-2.5">
                <Text className="text-sm font-semibold text-ink">{c.browse.label}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      {content.parent ? (
        <View className="mx-4 gap-2 rounded-2xl bg-surface p-4">
          <Eyebrow text={content.parent.eyebrow} />
          <Text className="text-lg font-bold text-ink">{content.parent.title}</Text>
          {content.parent.steps.map((s, i) => (
            <View key={i} className="flex-row items-center gap-2">
              <Text className="h-6 w-6 rounded-full bg-primary text-center text-xs font-bold leading-6 text-white">{i + 1}</Text>
              <Text className="flex-1 text-sm text-ink">{s}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {content.faq ? <FaqList faq={content.faq} /> : null}
    </View>
  );
}

/** The print-store row. The store finder (form + map) is not ported yet: only the intro and steps show. */
export function PrintStore(p: { eyebrow?: string; title: string; subtitle?: string; steps: string[] }) {
  const colors = useThemeColors();
  return (
    <View className="gap-3 px-4 py-6">
      <Eyebrow text={p.eyebrow} />
      <Title text={p.title} />
      {p.subtitle ? <Text className="text-sm leading-5 text-muted">{p.subtitle}</Text> : null}
      {p.steps.map((s, i) => (
        <View key={i} className="flex-row items-center gap-2">
          <Ionicons name="checkmark-circle" size={18} color={colors.green} />
          <Text className="flex-1 text-sm text-ink">{s}</Text>
        </View>
      ))}
    </View>
  );
}
