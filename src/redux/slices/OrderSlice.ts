// Atlas Mobile - OrderSlice
// Migrated from ../atlas/src/redux/slices/OrderSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { withAcquisitionContext } from '../../lib/acquisition';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { TENANT_ID } from '../../config/env';

type OrdersResponse = {
  success: boolean;
  orders: Order[];
};

type TrackOrderResponse = {
  success: boolean;
  orders: TrackedOrder[];
};

type Order = {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  tax: number;
  discount: number;
  created_at: string;
  updated_at: string;
  payment_status: string;
  delivery_address?: string | null;
  items?: OrderItem[];
};

type TrackedOrder = {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  tax: number;
  discount: number;
  created_at: string;
  updated_at: string;
  payment_status?: string;
  /** "cod" / "cash" for cash on delivery (the web reads the same field). */
  payment_method?: string;
  delivery_address?: string | null;
  items?: TrackedOrderItem[];
};

type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  image_url?: string | null;
};

type TrackedOrderItem = {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  image_url?: string | null;
  modifiers?: Record<string, unknown>;
};

async function getCustomerId(): Promise<string | undefined> {
  return (await AsyncStorage.getItem('customer_id')) ?? undefined;
}

/** `&customer_id=...` when known (web: appendCustomerIdParam in lib/session.ts). */
function customerParam(customerId: string | undefined): string {
  return customerId ? `&customer_id=${encodeURIComponent(customerId)}` : '';
}

export const OrderSlice = createApi({
  reducerPath: 'OrderSlice',
  baseQuery,
  endpoints: (builder) => ({
    getOrders: builder.query<OrdersResponse, any>({
      query: async ({
        limit,
        offset,
        order_by,
        status,
      }: {
        limit?: number;
        offset?: number;
        order_by?: string;
        status?: string;
      }) => {
        // React Native's fetch rejects a body on GET, so (like the web's
        // appendCustomerIdParam) customer_id goes in the query string.
        const customerId = await getCustomerId();
        const dateRange = order_by
          ? `&date_from=${new Date(`${order_by}-01-01`).toISOString().slice(0, 10)}&date_to=${new Date().toISOString().slice(0, 10)}`
          : '';
        return {
          url: `/functions/v1/get-orders?tenant_id=${TENANT_ID}&limit=${limit || 10}&offset=${offset || 0}${status ? `&status=${status}` : ''}${dateRange}${customerParam(customerId)}`,
          method: 'GET',
        };
      },
    }),
    createOrder: builder.mutation<any, any>({
      async query(values) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          // Same ORD-<time>-<number> format as the web; the number comes from a
          // secure random source (expo-crypto) instead of Math.random.
          order_number: `ORD-${Date.now()}-${Crypto.getRandomValues(new Uint32Array(1))[0] % 1e9}`,
          customer_id: customerId,
          ...values,
        });
        return {
          url: '/functions/v1/create-order',
          method: 'POST',
          body: context,
        };
      },
    }),
    trackOrder: builder.query<TrackOrderResponse, string>({
      async query(orderId) {
        const customerId = await getCustomerId();
        return {
          url: `/functions/v1/get-orders?tenant_id=${TENANT_ID}&order_id=${encodeURIComponent(orderId)}${customerParam(customerId)}`,
          method: 'GET',
        };
      },
    }),
    returnCancelOrder: builder.mutation<any, any>({
      async query({ orderId, action }: { orderId: string; action: 'return' | 'cancel' }) {
        const customerId = await getCustomerId();
        const context = await withAcquisitionContext({
          tenant_id: TENANT_ID,
          customer_id: customerId,
        });
        return {
          url: '/functions/v1/get-orders',
          method: 'PATCH',
          body: {
            ...context,
            order_id: orderId,
            action,
          },
        };
      },
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useLazyGetOrdersQuery,
  useCreateOrderMutation,
  useTrackOrderQuery,
  useReturnCancelOrderMutation,
} = OrderSlice;