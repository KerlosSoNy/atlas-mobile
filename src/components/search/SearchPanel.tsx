import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import type { Lang, TcProduct } from '@/lib/thecoins/types';
import { isBook, localized } from '@/lib/thecoins/catalog';
import { normalizeSearchQuery, splitByQuery } from '@/lib/searchQuery';
import { loadRecentSearches, removeRecentSearch } from '@/lib/recentSearches';
import { BOOK_SHOP, useGetCategoryProductsQuery, useGetListingBaseQuery } from '@/redux/slices/CatalogSlice';
import { SEARCH_SUGGESTIONS_LIMIT } from '@/redux/slices/SearchSlice';
import { useCatalogIndex } from '@/hooks/useCatalogIndex';
import { useThemeColors } from '@/lib/theme';

const DEBOUNCE_MS = 300;

/** Debounced copy of a value: the suggestions only ask the API once the user stops typing. */
function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

/**
 * Port of the web SearchPanel: live product suggestions while typing; recent searches and the
 * book-shop categories while the box is empty.
 */
export function SearchPanel({ query, onSearch, onNavigate }: { query: string; onSearch: (q: string) => void; onNavigate?: () => void }) {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation('nav');
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const typed = query.trim();
  const normalized = normalizeSearchQuery(useDebounced(typed, DEBOUNCE_MS));
  const pending = normalizeSearchQuery(typed) !== normalized;

  const results = useGetCategoryProductsQuery(
    { query: { q: normalized, per_page: String(SEARCH_SUGGESTIONS_LIMIT) }, lang },
    { skip: !normalized },
  );
  const catalog = useCatalogIndex();
  const featured = useGetListingBaseQuery({ rootSlug: BOOK_SHOP, lang, format: null }, { skip: !!typed });

  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    loadRecentSearches().then((list) => live && setRecent(list));
    return () => {
      live = false;
    };
  }, []);

  const go = (href: Href) => {
    onNavigate?.();
    pushOnce(href);
  };

  const openProduct = (p: TcProduct) => go((isBook(p, catalog.index) ? `/shop/${p.id}` : `/stationery/${p.id}`) as Href);

  if (typed) {
    const products = (results.data?.products ?? []).slice(0, SEARCH_SUGGESTIONS_LIMIT);
    const loading = pending || results.isFetching;
    return (
      <View className="overflow-hidden rounded-2xl border border-line bg-background">
        <Text className="px-4 pb-1 pt-3 text-xs font-semibold uppercase text-muted">{t('search.suggestions', { q: typed })}</Text>
        {loading && !products.length ? (
          <View className="items-center py-6">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : !products.length ? (
          <Text className="px-4 py-4 text-sm text-muted">{t('search.noSuggestions')}</Text>
        ) : (
          products.map((p) => {
            const name = localized(p.name, p.translations, lang);
            return (
              <Pressable key={p.id} onPress={() => openProduct(p)} accessibilityRole="link" className="flex-row items-center gap-3 px-4 py-2 active:bg-surface">
                <View className="h-12 w-10 overflow-hidden rounded-md bg-surface">
                  {p.image_url ? (
                    <Image source={{ uri: p.image_url }} style={{ width: '100%', height: '100%' }} contentFit="contain" transition={150} />
                  ) : null}
                </View>
                <View className="flex-1">
                  <Text numberOfLines={1} className="text-sm text-ink">
                    {splitByQuery(name, typed).map((part, i) => (
                      <Text key={i} className={part.match ? 'font-bold text-primary' : undefined}>
                        {part.text}
                      </Text>
                    ))}
                  </Text>
                  {p.category_name ? (
                    <Text numberOfLines={1} className="text-xs text-muted">
                      {p.category_name}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })
        )}
        <Pressable onPress={() => onSearch(typed)} accessibilityRole="button" className="flex-row items-center gap-2 border-t border-line px-4 py-3 active:bg-surface">
          <Ionicons name="search" size={16} color={colors.primary} />
          <Text numberOfLines={1} className="flex-1 text-sm font-semibold text-primary">
            {t('search.searchAll', { q: typed })}
          </Text>
        </Pressable>
      </View>
    );
  }

  const categories = featured.data?.base?.sub_categories ?? [];
  return (
    <View className="gap-6">
      <View className="gap-2">
        <Text className="text-xs font-semibold uppercase text-muted">{t('search.recent')}</Text>
        {recent.length ? (
          recent.map((q) => (
            <View key={q} className="flex-row items-center gap-3">
              <Pressable onPress={() => onSearch(q)} accessibilityRole="button" className="flex-1 flex-row items-center gap-3 py-2">
                <Ionicons name="time-outline" size={18} color={colors.muted} />
                <Text numberOfLines={1} className="flex-1 text-sm text-ink">
                  {q}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => removeRecentSearch(q).then(setRecent)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t('search.removeRecent', { q })}
              >
                <Ionicons name="close" size={18} color={colors.muted} />
              </Pressable>
            </View>
          ))
        ) : (
          <Text className="text-sm text-muted">{t('search.noRecent')}</Text>
        )}
      </View>

      {categories.length ? (
        <View className="gap-2">
          <Text className="text-xs font-semibold uppercase text-muted">{t('search.featured')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {categories.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => go({ pathname: '/shop', params: { category: c.slug } } as Href)}
                accessibilityRole="link"
                className="rounded-full border border-line bg-surface px-4 py-2"
              >
                <Text className="text-sm text-ink">{localized(c.name, c.translations, lang)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
