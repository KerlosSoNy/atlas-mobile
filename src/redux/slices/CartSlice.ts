// Atlas Mobile - CartSlice
// Migrated from ../atlas/src/redux/slices/CartSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { withAcquisitionContext } from '../../lib/acquisition';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { TENANT_ID } from '../../config/env';

// Same fields as the web CartItem. `variations` carries the copy type (soft/hard).
export type CartItem = {
  id: string;
  menu_item_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  price?: number;
  image_url: string | null;
  variations?: { group_id?: string; group_name: string; options: { id?: string; name: string; price_modifier?: number }[] }[];
};

export type CartResponse = {
  cart: {
    id: string;
    tenant_id: string;
    customer_id: string;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
  };
  items: CartItem[];
  items_count: number;
};

type CampaignList = {
  id: string;
  name: string;
  status: string;
  config?: Record<string, unknown>;
}[];

// Same as the web: a guest has no customer_id, so send undefined (dropped from JSON), not null.
async function getCustomerId(): Promise<string | undefined> {
  return (await AsyncStorage.getItem('customer_id')) ?? undefined;
}

export const CartSlice = createApi({
  reducerPath: 'CartSlice',
  baseQuery,
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    getCart: builder.query<CartResponse, void>({
      providesTags: ['Cart'],
      async query() {
        const customerId = await getCustomerId();
        return {
          url: `/functions/v1/cart/get`,
          method: 'POST',
          body: {
            tenant_id: TENANT_ID,
            customer_id: customerId,
          },
        };
      },
    }),
    addToCart: builder.mutation<CartResponse, { product_id: string; quantity?: number; variations?: unknown; modifiers?: unknown }>({
      invalidatesTags: ['Cart'],
      async query({ product_id, quantity = 1, variations = [], modifiers }) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
          menu_item_id: product_id,
          quantity,
          variations,
          ...(modifiers ? { modifiers } : {}),
        });
        return {
          url: '/functions/v1/cart/add',
          method: 'POST',
          body: context,
        };
      },
    }),
    updateCart: builder.mutation<CartResponse, { product_id: string; quantity: number }>({
      invalidatesTags: ['Cart'],
      async query({ product_id, quantity }) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
          item_id: product_id,
          quantity,
        });
        return {
          url: '/functions/v1/cart/update',
          method: 'POST',
          body: context,
        };
      },
    }),
    clearCart: builder.mutation<CartResponse, void>({
      invalidatesTags: ['Cart'],
      async query() {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
        });
        return {
          url: '/functions/v1/cart/clear',
          method: 'POST',
          body: context,
        };
      },
    }),
    removeItem: builder.mutation<CartResponse, string>({
      invalidatesTags: ['Cart'],
      async query(product_id) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
          item_id: product_id,
        });
        return {
          url: '/functions/v1/cart/remove',
          method: 'POST',
          body: context,
        };
      },
    }),
    listCampains: builder.query<CampaignList, void>({
      query: () => ({
        url: `/rest/v1/smart_campaigns?tenant_id=eq.${TENANT_ID}&status=eq.active&select=*`,
        method: 'GET',
      }),
    }),
    submitCampaign: builder.mutation<unknown, { cart_items: unknown[]; subtotal: number }>({
      async query({ cart_items, subtotal }) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
          cart_items,
          subtotal,
        });
        return {
          url: '/functions/v1/apply-cart-campaigns',
          method: 'POST',
          body: context,
        };
      },
    }),
    CalculateShipping: builder.mutation<{ delivery_fee?: number }, { cart_items?: unknown[]; zone_id?: string; sub_zone_id?: string; address_id?: string; subtotal: number }>({
      async query({ cart_items, zone_id, sub_zone_id, address_id, subtotal }) {
        const body: Record<string, unknown> = {
          tenant_id: TENANT_ID,
          order_type: 'delivery',
          subtotal,
        };
        if (cart_items) body.cart_items = cart_items;
        if (zone_id) body.zone_id = zone_id;
        if (sub_zone_id) body.sub_zone_id = sub_zone_id;
        if (address_id) body.address_id = address_id;
        const context = await withAcquisitionContext(body);
        return {
          url: '/functions/v1/calculate-shipping',
          method: 'POST',
          body: context,
        };
      },
    }),
  }),
});

export const {
  useGetCartQuery,
  useLazyGetCartQuery,
  useAddToCartMutation,
  useUpdateCartMutation,
  useClearCartMutation,
  useRemoveItemMutation,
  useListCampainsQuery,
  useSubmitCampaignMutation,
  useCalculateShippingMutation,
} = CartSlice;