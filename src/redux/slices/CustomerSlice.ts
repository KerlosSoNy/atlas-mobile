import { createApi } from "@reduxjs/toolkit/query/react";
import { TENANT_ID } from '../../config/env';
import baseQuery from "../baseQuery";
import { LoyaltyTransaction, CustomerTier, Reward } from "../../types";

/**
 * Atlas Mobile - CustomerSlice
 * Migrated from /src/redux/slices/CustomerSlice.tsx
 */

const TENANT = TENANT_ID;

type Raw = Record<string, unknown>;

/** Product ids out of a customer-favorites list, whatever the row shape. */
export function favoriteIds(data: unknown): string[] {
  const d = data as Raw | undefined;
  const rows = (Array.isArray(data) ? data : (d?.favorites ?? d?.items ?? d?.data ?? [])) as Raw[];
  return rows
    .map((r) => (r.menu_item_id ?? r.product_id ?? (r.menu_item as Raw | undefined)?.id ?? (r.product as Raw | undefined)?.id ?? r.id) as string | undefined)
    .filter((id): id is string => typeof id === "string");
}

export const CustomerSlice = createApi({
  reducerPath: "CustomerSlice",
  baseQuery,
  tagTypes: ["Favorites"],
  endpoints: (builder) => ({
    getFavorites: builder.query<string[], void>({
      providesTags: ["Favorites"],
      query: () => ({ url: `/functions/v1/customer-favorites?tenant_id=${TENANT}&limit=200`, method: "GET" }),
      transformResponse: favoriteIds,
    }),
    addFavorite: builder.mutation<unknown, string>({
      invalidatesTags: ["Favorites"],
      query: (menu_item_id) => ({ url: `/functions/v1/customer-favorites`, method: "POST", body: { tenant_id: TENANT, menu_item_id } }),
    }),
    removeFavorite: builder.mutation<unknown, string>({
      invalidatesTags: ["Favorites"],
      query: (menu_item_id) => ({ url: `/functions/v1/customer-favorites?menu_item_id=${menu_item_id}&tenant_id=${TENANT}`, method: "DELETE" }),
    }),
    getCustomerTier: builder.query<CustomerTier | null, void>({
      query: () => ({ url: `/functions/v1/get-customer-tier`, method: "GET" }),
      transformResponse: (r: Raw) => (r?.success ? (r as unknown as CustomerTier) : null),
    }),
    getLoyaltyTransactions: builder.query<LoyaltyTransaction[], void>({
      query: () => ({ url: `/functions/v1/get-loyalty-transactions?limit=50`, method: "GET" }),
      transformResponse: (r: Raw) => (Array.isArray(r?.transactions) ? (r.transactions as LoyaltyTransaction[]) : []),
    }),
    // REST endpoint: apikey only (baseQuery never sends the customer token to /rest/).
    getRewards: builder.query<Reward[], void>({
      query: () => ({ url: `/rest/v1/rewards?tenant_id=eq.${TENANT}&is_active=eq.true&order=points_cost`, method: "GET" }),
      transformResponse: (r: unknown) => (Array.isArray(r) ? (r as Reward[]) : []),
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
  useGetCustomerTierQuery,
  useGetLoyaltyTransactionsQuery,
  useGetRewardsQuery,
} = CustomerSlice;