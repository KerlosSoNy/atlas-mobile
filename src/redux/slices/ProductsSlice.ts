// Atlas Mobile - ProductsSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/ProductsSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { ProductMenuItem } from '../../types';

import { TENANT_ID } from '../../config/env';

export const ProductsSlice = createApi({
  reducerPath: 'ProductsSlice',
  baseQuery,
  endpoints: (builder) => ({
    GetProductById: builder.query<ProductMenuItem | undefined, string>({
      query: (id) => ({
        url: `/functions/v1/get-menu-items?id=${id}&tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
      transformResponse: (r: { data?: ProductMenuItem[] } | ProductMenuItem) => {
        const list = (r as { data?: ProductMenuItem[] })?.data;
        return Array.isArray(list) ? list[0] : (r as ProductMenuItem);
      },
    }),
  }),
});

export const { useGetProductByIdQuery } = ProductsSlice;
