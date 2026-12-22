import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CartButton } from '@/components/cart/CartButton';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { type Href, router, useLocalSearchParams } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';
import type { Lang, TcProduct } from '@/lib/thecoins/types';
import { COPY_TYPES } from '@/lib/copyType';
import { FORMAT_ATTRIBUTE, isBook, isTeacher, toBookCard, toStationeryCard } from '@/lib/thecoins/catalog';
import {
  type FilterDef,
  type SearchParams,
  SORT_KEYS,
  formatValues,
  hasFilters,
  listingQuery,
  listingTitle,
  paramOne,
  parsePage,
  parseSort,
  selectedFormat,
  selectedSlug,
  toFilterDefs,
} from '@/lib/thecoins/listing';
import {
  BOOK_SHOP,
  FORMAT_CATEGORY,
  useGetCategoryProductsQuery,
  useGetCategorySlugsQuery,
  useGetCmsPageQuery,
  useGetListingBaseQuery,
  useGetProductAttributesQuery,
  useGetVendorsQuery,
} from '@/redux/slices/CatalogSlice';
import { useCatalogIndex } from '@/hooks/useCatalogIndex';
import { BookCardView } from '@/components/cms/BookRail';
import { StationeryCardView } from '@/components/cms/StationeryRail';
import { CmsPageView } from '@/components/cms/CmsPageView';
import { SearchPanel } from '@/components/search/SearchPanel';
import { rememberSearch } from '@/lib/recentSearches';
import { FilterSheet, filterKeys } from './FilterSheet';
import { useThemeColors } from '@/lib/theme';

const PAD = 16;
const GAP = 12;

type Changes = Record<string, string | undefined>;

/** Port of the web TcListing: a category listing driven by the URL params, the store's filters[] and a CMS footer. */
export function TcListingScreen({ rootSlug, cmsSlug, perPage = 16 }: { rootSlug: string; cmsSlug: string; perPage?: number }) {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation();
  const lang: Lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const params = useLocalSearchParams() as SearchParams;
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - PAD * 2 - GAP) / 2);
  const isBookShop = rootSlug === BOOK_SHOP;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const urlQuery = paramOne(params, 'q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  // Any change to the listing (filter, sort, search, page) starts again at the top.
  const listRef = useRef<FlashListRef<TcProduct>>(null);
  const paramsKey = JSON.stringify(params);
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, [paramsKey]);

  /** Every change but paging returns to page 1. */
  const update = (changes: Changes) => router.setParams({ page: undefined, ...changes } as never);

  /** A search always shows its results in the Book Shop, which lists the whole store (as on the web). */
  const [focused, setFocused] = useState(false);
  const submit = (raw: string) => {
    const q = raw.trim();
    setFocused(false);
    if (!q) {
      update({ q: undefined });
      return;
    }
    setQuery(q);
    void rememberSearch(q);
    if (isBookShop) update({ q });
    else pushOnce({ pathname: '/shop', params: { q } } as Href);
  };

  const attributes = useGetProductAttributesQuery();
  const vendors = useGetVendorsQuery(undefined, { skip: !isBookShop });
  const teachers = useMemo(() => (vendors.data?.vendors ?? []).filter(isTeacher), [vendors.data]);
  const formats = useMemo(() => formatValues(attributes.data ?? []), [attributes.data]);

  // Old links: ?format=soft|hard and the format category slugs (?category=soft-copy) become ?sale_option=.
  const slugFormat = COPY_TYPES.find((f) => FORMAT_CATEGORY[f] === selectedSlug(params));
  const linkFormat = slugFormat ?? (paramOne(params, 'format') as (typeof COPY_TYPES)[number] | undefined);
  const linkValue = linkFormat ? formats[linkFormat] : undefined;
  useEffect(() => {
    if (!linkFormat || !linkValue) return;
    update({
      format: undefined,
      ...(slugFormat ? { category: undefined, curriculum: undefined } : {}),
      [FORMAT_ATTRIBUTE]: linkValue,
    });
  }, [linkFormat, linkValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const teacherSlug = paramOne(params, 'teacher');
  const teacher = teacherSlug ? teachers.find((v) => v.slug === teacherSlug) : undefined;
  const unknownTeacher = !!teacherSlug && isBookShop && vendors.isSuccess && !teacher;

  const listing = useGetListingBaseQuery({ rootSlug, lang, format: selectedFormat(params) });
  const slugs = useGetCategorySlugsQuery();
  const rootId = listing.data?.rootId ?? null;
  const base = listing.data?.base ?? null;
  const slug = selectedSlug(params);
  const subId =
    (slug &&
      (base?.sub_categories.find((c) => c.slug === slug)?.id ??
        Object.entries(slugs.data ?? {}).find(([, s]) => s === slug)?.[0])) ||
    null;

  const noRoot = listing.isSuccess && !rootId && !isBookShop;
  const waiting = listing.isLoading || attributes.isLoading || (isBookShop && vendors.isLoading) || (!!slug && !subId && slugs.isLoading);
  const blocked = waiting || noRoot || unknownTeacher || !!linkFormat;

  const products = useGetCategoryProductsQuery(
    { query: listingQuery(params, rootId, subId, perPage, teacher?.id ?? null), lang },
    { skip: blocked },
  );
  const cms = useGetCmsPageQuery({ slug: cmsSlug, lang });
  const catalog = useCatalogIndex();

  const res = products.data;
  const filters: FilterDef[] = useMemo(() => {
    if (!res) return [];
    const bookGroups: FilterDef[] = isBookShop
      ? [
          {
            param: FORMAT_ATTRIBUTE,
            label: t('catalog.filterGroups.format'),
            options: COPY_TYPES.filter((f) => formats[f]).map((f) => ({
              value: formats[f] as string,
              label: t(f === 'soft' ? 'home.bookCard.softCopy' : 'home.bookCard.hardCopy'),
            })),
          },
          {
            param: 'teacher',
            label: t('catalog.filterGroups.teacher'),
            single: true,
            options: teachers.map((v) => ({ value: v.slug, label: v.name })),
          },
        ]
      : [];
    return toFilterDefs(res, base, params, attributes.data ?? [], lang, t('catalog.filterGroups.showOnly'), bookGroups, t('catalog.filterGroups.categoryTitle'));
  }, [res, base, params, attributes.data, lang, formats, teachers, isBookShop, t]);

  const title = res
    ? listingTitle(res, base, params, lang, (q) => t('catalog.searchTitle', { q }), isBookShop ? t('nav.links.bookShop') : '', teacher?.name)
    : '';
  const page = parsePage(params);
  const pg = res?.pagination;
  const total = pg?.products_count ?? 0;
  const from = total ? (page - 1) * perPage + 1 : 0;
  const to = Math.min(page * perPage, total);
  const sort = parseSort(params);
  const filtered = hasFilters(params);
  const empty = noRoot || unknownTeacher || (!!linkFormat && !linkValue && !attributes.isLoading);

  const clearHref = () => {
    const changes: Changes = { q: undefined, sort: undefined, teacher: undefined, format: undefined };
    for (const f of filters) for (const k of filterKeys(f)) changes[k] = undefined;
    update(changes);
  };

  const renderItem = ({ item, index }: { item: TcProduct; index: number }) => (
    <View style={{ width: cardWidth, marginStart: index % 2 ? GAP / 2 : 0, marginEnd: index % 2 ? 0 : GAP / 2, marginBottom: GAP }}>
      {isBook(item, catalog.index) ? (
        <BookCardView book={toBookCard(item, catalog.index, lang)} width={cardWidth} />
      ) : (
        <StationeryCardView item={toStationeryCard(item, catalog.index, lang)} width={cardWidth} />
      )}
    </View>
  );

  const header = (
    <View className="gap-3 pb-4">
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
          <Pressable onPress={() => { setQuery(''); update({ q: undefined }); }} hitSlop={8} accessibilityRole="button">
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      <CartButton />
      </View>

      {focused ? <SearchPanel query={query} onSearch={submit} onNavigate={() => setFocused(false)} /> : null}

      {title ? <Text className="text-2xl font-bold text-ink">{title}</Text> : null}

      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-sm text-muted">{total ? t('catalog.showing', { from, to, total }) : ''}</Text>
        <View className="flex-row gap-2">
          <Pressable onPress={() => setSortOpen((o) => !o)} accessibilityRole="button" className="flex-row items-center gap-1 rounded-full border border-line bg-surface px-3 py-2">
            <Ionicons name="swap-vertical" size={16} color={colors.ink} />
            <Text className="text-sm text-ink">{t(`catalog.sort.${sort}`)}</Text>
          </Pressable>
          {filters.length ? (
            <Pressable onPress={() => setFiltersOpen(true)} accessibilityRole="button" className="flex-row items-center gap-1 rounded-full border border-line bg-surface px-3 py-2">
              <Ionicons name="options-outline" size={16} color={colors.ink} />
              <Text className="text-sm text-ink">{t('catalog.filter')}</Text>
              {filtered ? <View className="h-2 w-2 rounded-full bg-primary" /> : null}
            </Pressable>
          ) : null}
        </View>
      </View>

      {sortOpen ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          {SORT_KEYS.map((k) => (
            <Pressable
              key={k}
              onPress={() => { setSortOpen(false); update({ sort: k === 'new' ? undefined : k }); }}
              accessibilityRole="radio"
              accessibilityState={{ selected: k === sort }}
              className={`rounded-full border px-4 py-2 ${k === sort ? 'border-primary bg-primary' : 'border-line bg-surface'}`}
            >
              <Text className={k === sort ? 'font-semibold text-white' : 'text-ink'}>{t(`catalog.sort.${k}`)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  const emptyView = (
    <View className="items-center gap-3 py-16">
      <Text className="text-lg font-bold text-ink">{filtered || total ? t('catalog.emptyTitle') : t('catalog.emptyYet')}</Text>
      {filtered ? (
        <>
          <Text className="text-center text-muted">{t('catalog.emptyText')}</Text>
          <Pressable onPress={clearHref} accessibilityRole="button" className="rounded-full bg-primary px-6 py-3">
            <Text className="font-semibold text-white">{t('catalog.clear')}</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );

  const loading = !empty && (blocked || products.isLoading);
  const failed = !empty && !loading && (products.isError || listing.isError);

  const footer = (
    <View className="gap-8 pt-2">
      {pg && pg.total_pages > 1 ? (
        <View className="flex-row items-center justify-center gap-4" accessibilityLabel={t('catalog.pagination')}>
          <Pressable
            disabled={page <= 1}
            onPress={() => update({ page: page - 1 > 1 ? String(page - 1) : undefined })}
            accessibilityRole="button"
            accessibilityLabel={t('catalog.previous')}
            className={`h-10 w-10 items-center justify-center rounded-full border border-line bg-surface ${page <= 1 ? 'opacity-40' : ''}`}
          >
            <Ionicons name={lang === 'ar' ? 'chevron-forward' : 'chevron-back'} size={18} color={colors.ink} />
          </Pressable>
          <Text className="text-ink">
            {page} / {pg.total_pages}
          </Text>
          <Pressable
            disabled={page >= pg.total_pages}
            onPress={() => update({ page: String(page + 1) })}
            accessibilityRole="button"
            accessibilityLabel={t('catalog.next')}
            className={`h-10 w-10 items-center justify-center rounded-full border border-line bg-surface ${page >= pg.total_pages ? 'opacity-40' : ''}`}
          >
            <Ionicons name={lang === 'ar' ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.ink} />
          </Pressable>
        </View>
      ) : null}
      {cms.data ? <CmsPageView page={cms.data} index={catalog.index} lang={lang} /> : null}
    </View>
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <FlashList
        ref={listRef}
        data={empty || loading || failed ? [] : res?.products ?? []}
        keyExtractor={(p) => p.id}
        numColumns={2}
        renderItem={renderItem}
        contentContainerStyle={{ padding: PAD }}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loading ? (
            <View className="items-center py-24">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : failed ? (
            <View className="items-center gap-4 py-16">
              <Text className="text-center text-muted">{t('common.loadFailed')}</Text>
              <Pressable onPress={() => { listing.refetch(); if (!blocked) products.refetch(); }} accessibilityRole="button" className="rounded-full bg-primary px-6 py-3">
                <Text className="font-semibold text-white">{t('common.retry')}</Text>
              </Pressable>
            </View>
          ) : (
            emptyView
          )
        }
        ListFooterComponent={footer}
        refreshing={products.isFetching && !products.isLoading}
        onRefresh={() => {
          listing.refetch();
          cms.refetch();
          if (!blocked) products.refetch();
        }}
      />
      <FilterSheet
        visible={filtersOpen}
        filters={filters}
        params={params}
        onClose={() => setFiltersOpen(false)}
        onApply={(changes) => {
          setFiltersOpen(false);
          update(changes);
        }}
      />
    </SafeAreaView>
  );
}
