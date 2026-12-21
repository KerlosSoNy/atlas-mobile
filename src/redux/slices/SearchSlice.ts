// Atlas Mobile - SearchSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/SearchSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';

import { TENANT_ID } from '../../config/env';

export const SEARCH_SUGGESTIONS_LIMIT = 6;

function normalizeSearchQuery(searchTerm: string): string {
  return searchTerm
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const SearchSlice = createApi({
  reducerPath: 'SearchSlice',
  baseQuery,
  endpoints: (builder) => ({
    GetTrendingSearches: builder.query<any[], void>({
      query: () => ({
        url: `/functions/v1/storefront-search?tenant_id=${TENANT_ID}&action=trending`,
        method: 'GET',
      }),
    }),
    GetRecentSearches: builder.query<any[], void>({
      query: () => ({
        url: `/functions/v1/storefront-search?tenant_id=${TENANT_ID}&action=recent`,
        method: 'GET',
      }),
    }),
    GetSearch: builder.query<any, string>({
      query: (searchTerm: string) => ({
        url: `/functions/v1/storefront-search?tenant_id=${TENANT_ID}&action=search&per_page=${SEARCH_SUGGESTIONS_LIMIT}&q=${encodeURIComponent(normalizeSearchQuery(searchTerm))}`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useGetTrendingSearchesQuery,
  useGetRecentSearchesQuery,
  useGetSearchQuery,
} = SearchSlice;