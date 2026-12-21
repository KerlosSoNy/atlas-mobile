// Atlas Mobile - CatalogSlice: TheCoins storefront reads (atlas/src/lib/thecoins/*).
import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { TENANT_ID } from '../../config/env';
import { localizePage } from '@/lib/thecoins/cms';
import { COPY_TYPES, type CopyType } from '@/lib/copyType';
import type { CmsPage, Lang, TcAttribute, TcCategoryProducts, TcFullMenu, TcNavItem, TcProduct, TcVendor } from '@/lib/thecoins/types';

const qs = (params: Record<string, string | number | undefined | null>) =>
  Object.entries({ tenant_id: TENANT_ID, ...params })
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');

export type CategoryProductsArgs = {
  category_id?: string;
  vendor_id?: string;
  order_by?: string;
  page?: number;
  per_page?: number;
  price_min?: number;
  price_max?: number;
  /** Attribute filters, keyed by attribute name (sent as attr_<name>). */
  attrs?: Record<string, string>;
  /** Raw query params (from listingQuery); merged after the fields above. */
  query?: Record<string, string>;
  /** Only splits the cache by language: baseQuery sends Accept-Language. */
  lang?: Lang;
};

/** The web's api.ts Book Shop constants. */
export const BOOK_SHOP = 'book-shop';
export const FORMAT_CATEGORY: Record<CopyType, string> = { soft: 'soft-copy', hard: 'hard-copy' };
const FORMAT_SLUGS = new Set(Object.values(FORMAT_CATEGORY));
/** Root categories that hold no books. "uncategorized-2" mixes books and other items, so it stays out too. */
const NOT_BOOKS = new Set(['stationery', 'pen-amp-pencil', 'uncategorized', 'uncategorized-2']);

/** With several category_id values the API returns `category` as an array; one listing has no single category. */
const oneCategory = (res: TcCategoryProducts): TcCategoryProducts =>
  Array.isArray(res.category) ? { ...res, category: null } : res;

export type ListingBase = {
  /**
   * The category_id to list: the root category of rootSlug. For the Book Shop it is every
   * book root category, comma-joined (the API accepts several ids). null when none is found.
   */
  rootId: string | null;
  /** The unfiltered per_page=1 listing: sub-categories and the sub-category filter. */
  base: TcCategoryProducts | null;
  /** Format → root category id ("soft-copy" / "hard-copy"). */
  formatIds: Partial<Record<CopyType, string>>;
};

const withoutSubCategories = (res: TcCategoryProducts | null, drop: (slug: string) => boolean): TcCategoryProducts | null => {
  if (!res) return res;
  const sub_categories = res.sub_categories.filter((c) => !drop(c.slug));
  const ids = new Set(sub_categories.map((c) => c.id));
  return {
    ...res,
    sub_categories,
    filters: res.filters.map((f) =>
      f.name === 'sub_category' ? { ...f, values: (f.values ?? []).filter((v) => ids.has(typeof v === 'string' ? v : v.id)) } : f,
    ),
  };
};

export const CatalogSlice = createApi({
  reducerPath: 'CatalogSlice',
  baseQuery,
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getFullMenu: builder.query<TcFullMenu, void>({
      query: () => `/functions/v1/get-full-menu?${qs({})}`,
    }),
    getProductAttributes: builder.query<TcAttribute[], void>({
      query: () => `/functions/v1/get-product-attributes?${qs({})}`,
      transformResponse: (r: { attributes?: TcAttribute[] }) => r.attributes ?? [],
    }),
    getCategoryProducts: builder.query<TcCategoryProducts, CategoryProductsArgs>({
      query: ({ attrs, query, lang: _lang, ...rest }) =>
        `/functions/v1/get-category-products?${qs({
          ...rest,
          ...Object.fromEntries(Object.entries(attrs ?? {}).map(([k, v]) => [`attr_${k}`, v])),
          ...query,
        })}`,
      transformResponse: oneCategory,
    }),
    /**
     * What a listing page needs before its product query (the web's TcListing): the root
     * category of rootSlug, its unfiltered base listing and the format category ids.
     * The Book Shop lists every book root category (all roots but NOT_BOOKS) and drops the
     * format categories from its sub-categories.
     */
    getListingBase: builder.query<ListingBase, { rootSlug: string; lang: Lang; format?: CopyType | null }>({
      async queryFn({ rootSlug, format }, _api, _extra, fetchWithBQ) {
        const list = async (params: Record<string, string | number | undefined>) => {
          const r = await fetchWithBQ(`/functions/v1/get-category-products?${qs(params)}`);
          const data = r.data as TcCategoryProducts | undefined;
          return data ? oneCategory(data) : null;
        };
        const menu = await fetchWithBQ(`/functions/v1/get-full-menu?${qs({})}`);
        if (menu.error) return { error: menu.error };
        const roots = ((menu.data as TcFullMenu)?.categories ?? []).filter((c) => !c.parent_category_id);
        // Root slugs come only from each root's listing (the menu has no slugs).
        const rootLists = await Promise.all(roots.map((c) => list({ category_id: c.id, per_page: 1 })));
        const rootIdOf = (slug: string) => {
          const i = rootLists.findIndex((l) => l?.category?.slug === slug);
          return i >= 0 ? String(roots[i].id) : null;
        };
        const rootId = rootIdOf(rootSlug);
        const formatIds: ListingBase['formatIds'] = {};
        for (const f of COPY_TYPES) {
          const id = rootIdOf(FORMAT_CATEGORY[f]);
          if (id) formatIds[f] = id;
        }
        if (rootSlug !== BOOK_SHOP) {
          const base = rootId ? rootLists[roots.findIndex((c) => String(c.id) === rootId)] : null;
          return { data: { rootId, base, formatIds } };
        }
        const formatId = format ? formatIds[format] : undefined;
        if (formatId) return { data: { rootId, base: await list({ category_id: formatId, per_page: 1 }), formatIds } };
        const bookIds = roots
          .filter((_, i) => {
            const slug = rootLists[i]?.category?.slug;
            return !!slug && !NOT_BOOKS.has(slug);
          })
          .map((c) => String(c.id))
          .join(',');
        if (!bookIds) return { data: { rootId: null, base: null, formatIds } };
        const raw = await list({ category_id: bookIds, per_page: 1 });
        const base = withoutSubCategories(raw, (slug) => FORMAT_SLUGS.has(slug) || NOT_BOOKS.has(slug));
        return { data: { rootId: bookIds, base, formatIds } };
      },
    }),
    getMenuItem: builder.query<TcProduct | undefined, string>({
      query: (id) => `/functions/v1/get-menu-items?${qs({ id })}`,
      transformResponse: (r: { data?: TcProduct[] }) => r.data?.[0],
    }),
    getVendors: builder.query<{ vendors: TcVendor[]; pagination?: unknown }, number | void>({
      query: (page) => `/functions/v1/get-vendors?${qs({ per_page: 100, page: page ?? 1 })}`,
    }),
    getNavigationMenu: builder.query<TcNavItem[], string>({
      query: (location) => `/functions/v1/get-navigation-menu?${qs({ location })}`,
      transformResponse: (r: { items?: TcNavItem[]; data?: TcNavItem[] } | TcNavItem[]) =>
        Array.isArray(r) ? r : r.items ?? r.data ?? [],
    }),
    getTenantInfo: builder.query<Record<string, unknown>, void>({
      query: () => `/functions/v1/get-tenant-info?${qs({})}`,
    }),
    /** Category id → slug, read the way the web does: one per_page=1 listing per root category. */
    getCategorySlugs: builder.query<Record<string, string>, void>({
      async queryFn(_arg, _api, _extra, fetchWithBQ) {
        const menu = await fetchWithBQ(`/functions/v1/get-full-menu?${qs({})}`);
        if (menu.error) return { error: menu.error };
        const roots = ((menu.data as TcFullMenu)?.categories ?? []).filter((c) => !c.parent_category_id);
        const lists = await Promise.all(
          roots.map((c) => fetchWithBQ(`/functions/v1/get-category-products?${qs({ category_id: c.id, per_page: 1 })}`)),
        );
        const slugs: Record<string, string> = {};
        for (const r of lists) {
          const l = r.data as TcCategoryProducts | undefined;
          for (const c of [l?.category, ...(l?.sub_categories ?? [])]) if (c?.id && c.slug) slugs[c.id] = c.slug;
        }
        return { data: slugs };
      },
    }),
    /** A CMS page by slug: read in en (the source language), then localized for ar, as the web does. */
    getCmsPage: builder.query<CmsPage | null, { slug: string; lang: Lang }>({
      query: ({ slug }) => ({
        url: `/functions/v1/get-cms-pages?${qs({ slug, lang: 'en' })}`,
        headers: { 'Accept-Language': 'en' },
      }),
      transformResponse: (res: { page?: CmsPage }, _meta, { lang }) =>
        res?.page ? (lang === 'ar' ? localizePage(res.page) : res.page) : null,
    }),
  }),
});

export const {
  useGetFullMenuQuery,
  useGetProductAttributesQuery,
  useGetCategoryProductsQuery,
  useGetMenuItemQuery,
  useGetVendorsQuery,
  useGetNavigationMenuQuery,
  useGetTenantInfoQuery,
  useGetCmsPageQuery,
  useGetCategorySlugsQuery,
  useGetListingBaseQuery,
} = CatalogSlice;
