import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import { rememberSearch } from '@/lib/recentSearches';
import { SearchPanel } from './SearchPanel';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

/** Search screen (opened from Home): a search box with live suggestions; submitting opens the book-shop results (/shop?q=). */
export function SearchScreen() {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const { t } = useTranslation('nav');
  const [query, setQuery] = useState('');

  const submit = (q: string) => {
    const value = q.trim();
    if (!value) return;
    rememberSearch(value);
    pushOnce({ pathname: '/shop', params: { q: value } } as Href);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="gap-4 px-4 pb-3 pt-2">
        <View className="flex-row items-center gap-3">
          <Pressable onPress={back} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('back')} className="h-10 w-10 items-center justify-center rounded-full bg-surface">
            <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
          </Pressable>
          <Text className="flex-1 text-2xl font-bold text-ink">{t('search.title')}</Text>
        </View>
        <View className="flex-row items-center gap-2 rounded-full border border-line bg-background px-4">
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => submit(query)}
            placeholder={t('search.placeholder')}
            placeholderTextColor={colors.muted}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            numberOfLines={1}
            className="flex-1 py-3 text-sm text-ink"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('search.clear')}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-4 pb-8">
        <SearchPanel query={query} onSearch={submit} />
      </ScrollView>
    </SafeAreaView>
  );
}
