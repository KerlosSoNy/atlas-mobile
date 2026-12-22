import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { Lang } from '@/lib/thecoins/types';
import { useGetCmsPageQuery } from '@/redux/slices/CatalogSlice';
import { useCatalogIndex } from '@/hooks/useCatalogIndex';
import { CmsPageView } from './CmsPageView';
import { useThemeColors } from '@/lib/theme';

/** Renders a TheCoins CMS page by slug, with loading / error / pull-to-refresh states. */
export function CmsScreen({
  slug,
  edges = ['top'],
  header,
}: {
  slug: string;
  edges?: Edge[];
  header?: React.ReactNode;
}) {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation('common');
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const page = useGetCmsPageQuery({ slug, lang });
  const catalog = useCatalogIndex();

  const refetch = () => {
    page.refetch();
    catalog.refetch();
  };

  let body: React.ReactNode;
  if (page.isLoading) {
    body = (
      <View className="flex-1 items-center justify-center py-24">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else if (page.isError || !page.data) {
    body = (
      <View className="flex-1 items-center justify-center gap-4 px-6 py-24">
        <Text className="text-center text-base text-muted">{t('loadFailed')}</Text>
        <Pressable onPress={refetch} className="rounded-full bg-primary px-6 py-3" accessibilityRole="button">
          <Text className="font-semibold text-white">{t('retry')}</Text>
        </Pressable>
      </View>
    );
  } else {
    body = <CmsPageView page={page.data} index={catalog.index} lang={lang} />;
  }

  return (
    <SafeAreaView edges={edges} className="flex-1 bg-page">
      {header}
      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-4"
        refreshControl={<RefreshControl refreshing={page.isFetching && !page.isLoading} onRefresh={refetch} />}
      >
        {body}
      </ScrollView>
    </SafeAreaView>
  );
}
