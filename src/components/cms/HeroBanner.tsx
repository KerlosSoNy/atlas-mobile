import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { openLink } from './openLink';

export type Slide = { id: string; image: string; chip: string; category: string; title: string; href: string };

/**
 * Same as the web (`data/home/banner.ts`): until the store uploads banner art, reuse the
 * design's book art so the layout holds. This is design art, not store content.
 */
const FALLBACK_ART = [
  { source: require('../../../assets/images/banner/english-books.png'), wide: true },
  { source: require('../../../assets/images/banner/cat-ielts.png'), wide: false },
  { source: require('../../../assets/images/banner/hero-book-front.png'), wide: false },
];

/** CMS banners widget → swipeable hero with auto-advance. */
export function HeroBanner({ slides }: { slides: Slide[] }) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const w = width - 32;
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<Slide>>(null);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % slides.length;
        list.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;
  return (
    <View className="pt-4">
      <FlatList
        ref={list}
        horizontal
        pagingEnabled
        snapToInterval={w + 12}
        decelerationRate="fast"
        data={slides}
        keyExtractor={(s) => s.id}
        getItemLayout={(_, i) => ({ length: w + 12, offset: (w + 12) * i, index: i })}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (w + 12)))}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index: i }) => (
          <Pressable
            accessibilityLabel={t('home.banner.slideOf', { n: i + 1, total: slides.length })}
            onPress={() => openLink(item.href)}
            style={{ width: w, height: w * 0.62 }}
            className="overflow-hidden rounded-2xl "
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" />
            ) : (
              <Image
                source={FALLBACK_ART[i % FALLBACK_ART.length].source}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                contentFit={FALLBACK_ART[i % FALLBACK_ART.length].wide ? 'contain' : 'contain'}
                contentPosition="top"
              />
            )}
            <LinearGradient colors={['transparent', 'rgba(16,24,40,0.85)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '75%' }} />
            <View className="flex-1 justify-end gap-1 p-4">
              {item.chip ? (
                <View className="self-start rounded-full bg-primary px-2 py-0.5"><Text className="text-[10px] font-bold text-white">{item.chip}</Text></View>
              ) : null}
              {item.category ? <Text className="text-xs text-white/80" numberOfLines={1}>{item.category}</Text> : null}
              {item.title ? <Text className="text-lg font-bold text-white" numberOfLines={3}>{item.title}</Text> : null}
              <Text className="mt-1 text-sm font-semibold text-white underline">{t('home.banner.buyNow')}</Text>
            </View>
          </Pressable>
        )}
      />
      {slides.length > 1 ? (
        <View className="mt-3 flex-row justify-center gap-1.5">
          {slides.map((s, i) => (
            <View key={s.id} className={i === index ? 'h-1.5 w-5 rounded-full bg-primary' : 'h-1.5 w-1.5 rounded-full bg-line'} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
