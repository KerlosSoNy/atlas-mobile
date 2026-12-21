// Atlas Mobile - HomeSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/HomeSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';

import { TENANT_ID } from '../../config/env';

export const HomeSlice = createApi({
  reducerPath: 'HomeSlice',
  baseQuery,
  endpoints: (builder) => ({
    getHomePage: builder.query<any, { slug: string }>({
      query: ({ slug }) => ({
        url: `/functions/v1/get-cms-pages?tenant_id=${TENANT_ID}&slug=${slug}`,
        method: 'GET',
      }),
    }),
  }),
});

export const { useGetHomePageQuery } = HomeSlice;
