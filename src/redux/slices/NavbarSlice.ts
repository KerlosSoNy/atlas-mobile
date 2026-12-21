// Atlas Mobile - NavbarSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/NavbarSlice.tsx
// Adapted for React Native with expo-router

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';

import { TENANT_ID } from '../../config/env';

export const NavbarSlice = createApi({
  reducerPath: 'NavbarSlice',
  baseQuery,
  endpoints: (builder) => ({
    getNavigationMenu: builder.query<any, string>({
      query: (location) => ({
        url: `/functions/v1/get-navigation-menu?tenant_id=${TENANT_ID}&location=${location}`,
        method: 'GET',
      }),
    }),
    getShopByRoom: builder.query<any, void>({
      query: () => ({
        url: `/functions/v1/get-product-attributes?tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
    }),
  }),
});

export const { useGetNavigationMenuQuery, useGetShopByRoomQuery } = NavbarSlice;