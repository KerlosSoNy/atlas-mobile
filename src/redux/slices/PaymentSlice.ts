// Atlas Mobile - PaymentSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/PaymentSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';

import { TENANT_ID } from '../../config/env';

type PaymentProviderType = 'paymob' | 'cod' | 'bank_transfer' | 'fawry' | 'fawry_plus' | 'instapay' | string;
type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | string;

interface CreatePaymentResponse {
  success: boolean;
  payment_id: string;
  provider_type: PaymentProviderType;
  status: PaymentStatus;
  checkout_url?: string;
  paymob_order_id?: string;
  message?: string;
  redirect_url?: string;
  payment_info?: {
    merchant_code?: string;
    reference_prefix?: string;
    service_code?: string;
    instructions?: string;
    ipa_address?: string;
    mobile_number?: string;
    account_holder?: string;
    bank_name?: string;
  };
  fawry_reference_number?: string;
  merchant_ref_num?: string;
  expiration_time?: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentProviderType;
  description?: string;
  icon?: string;
  admin_fee_percent: number | null;
  admin_fee: number | null;
}

interface GetPaymentMethodsResponse {
  success: boolean;
  methods: PaymentMethod[];
  message?: string;
}

export const PaymentSlice = createApi({
  reducerPath: 'PaymentSlice',
  baseQuery,
  endpoints: (builder) => ({
    getPaymentMethods: builder.query<GetPaymentMethodsResponse, void>({
      query: () => ({
        url: `/functions/v1/get-payment-methods?tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
    }),
    createPayment: builder.mutation<
      CreatePaymentResponse,
      {
        amount: number;
        method: string;
        order_id: string;
        customer_email: string;
        customer_name: string;
        customer_phone: string;
        items: any;
      }
    >({
      query: ({
        amount,
        method,
        order_id,
        customer_email,
        customer_name,
        customer_phone,
        items,
      }) => ({
        url: '/functions/v1/create-payment',
        method: 'POST',
        body: {
          tenant_id: TENANT_ID,
          amount,
          provider_type: method,
          order_id,
          customer_email,
          customer_name,
          customer_phone,
          items,
        },
      }),
    }),
  }),
});

export const { useGetPaymentMethodsQuery, useCreatePaymentMutation } = PaymentSlice;