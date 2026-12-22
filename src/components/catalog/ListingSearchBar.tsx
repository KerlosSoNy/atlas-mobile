import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CartButton } from '@/components/cart/CartButton';
import { SearchPanel } from '@/components/search/SearchPanel';
import { pushOnce } from '@/lib/navigation';
import { rememberSearch } from '@/lib/recentSearches';
import { useThemeColors } from '@/lib/theme';

/** The listing's search box, cart button and recent-search panel. It keeps the text in step with the URL's `q`. */
export function ListingSearchBar({
  urlQuery,
  isBookShop,
  onQuery,
}: {
  urlQuery: string;
  isBookShop: boolean;
  /** Sets (or clears) the `q` param of this listing. */
  onQuery: (q: string | undefined) => void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [query, setQuery] = useState(urlQuery);
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery);
    setQuery(urlQuery);
  }
  const [focused, setFocused] = useState(false);

  /** A search always shows its results in the Book Shop, which lists the whole store (as on the web). */
  const submit = (raw: string) => {
    const q = raw.trim();
    setFocused(false);
    if (!q) {
      onQuery(undefined);
      return;
    }
    setQuery(q);
    void rememberSearch(q);
    if (isBookShop) onQuery(q);
    else pushOnce({ pathname: '/shop', params: { q } } as Href);
  };

  return (
    <>
      <View className="flex-row items-center gap-2">
        <View className="flex-1 flex-row items-center gap-2 rounded-full border border-line bg-surface px-4">
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => submit(query)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={t('home.hero.searchPlaceholder')}
            placeholderTextColor={colors.muted}
            numberOfLines={1}
            returnKeyType="search"
            className="flex-1 py-3 text-sm text-ink"
          />
          {query ? (
            <Pressable onPress={() => { setQuery(''); onQuery(undefined); }} hitSlop={8} accessibilityRole="button">
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <CartButton />
      </View>

      {focused ? <SearchPanel query={query} onSearch={submit} onNavigate={() => setFocused(false)} /> : null}
    </>
  );
}
