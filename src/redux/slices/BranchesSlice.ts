// Atlas Mobile - BranchesSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/BranchesSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';

import { TENANT_ID } from '../../config/env';

type Store = {
  id: string;
  name: string;
  address: string;
  phone?: string | null;
  latitude: number;
  longitude: number;
  working_hours_start: string | null;
  working_hours_end: string | null;
  weekend_days: string[];
  weekend_working_hours_start: string | null;
  weekend_working_hours_end: string | null;
  sort_order: number;
  image_url: string | null;
  can_deliver: boolean;
  accept_orders: boolean;
  is_active: boolean;
  can_pickup: boolean;
  created_at: string;
  updated_at: string;
};

type StoresResponse = Store[];

/** A branch as TheCoins' public `get-public-branches` lists it (Find A Store). */
export type PublicBranch = {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  working_hours_start: string | null;
  working_hours_end: string | null;
  image_url: string | null;
  sort_order: number;
};

export const BranchesSlice = createApi({
  reducerPath: 'BranchesSlice',
  baseQuery,
  endpoints: (builder) => ({
    GetAllBranches: builder.query<StoresResponse, void>({
      query: () => ({
        url: `/rest/v1/branches?tenant_id=eq.${TENANT_ID}&is_active=eq.true`,
        method: 'GET',
      }),
    }),
    GetPublicBranches: builder.query<PublicBranch[], void>({
      query: () => ({
        url: `/functions/v1/get-public-branches?tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
      transformResponse: (res: { branches?: PublicBranch[] }) =>
        [...(res?.branches ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    }),
  }),
});

export const { useGetAllBranchesQuery, useGetPublicBranchesQuery } = BranchesSlice;