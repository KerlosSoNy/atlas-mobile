// Atlas Mobile - ProductsSlice: one product by id from get-menu-items.
import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '@/redux/baseQuery';
import { TENANT_ID } from '@/config/env';
import type { TcProduct } from '@/lib/thecoins/types';

export const ProductsSlice = createApi({
  reducerPath: 'ProductsSlice',
  baseQuery,
  endpoints: (builder) => ({
    GetProductById: builder.query<TcProduct | undefined, string>({
      query: (id) => ({
        url: `/functions/v1/get-menu-items?id=${id}&tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
      transformResponse: (r: { data?: TcProduct[] } | TcProduct) => {
        const list = (r as { data?: TcProduct[] })?.data;
        return Array.isArray(list) ? list[0] : (r as TcProduct);
      },
    }),
  }),
});

export const { useGetProductByIdQuery } = ProductsSlice;
