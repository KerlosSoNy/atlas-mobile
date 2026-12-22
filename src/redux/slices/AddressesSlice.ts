// Atlas Mobile - AddressesSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/AddressesSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { Address, CustomerAddressResult, DeliveryZonesResponse } from '../../types';

import { TENANT_ID } from '../../config/env';

/** Body the web sends to `customer-addresses` (POST, and PUT with `id`). */
export type AddressPayload = {
  label: string;
  address: string;
  building_number: string;
  floor: string;
  apartment: string | null;
  is_default: boolean;
  delivery_zone_id: string;
  delivery_sub_zone_id: string | null;
  zone_id: string;
  sub_zone_id: string | null;
};

export const AddressesSlice = createApi({
  reducerPath: 'AddressesSlice',
  tagTypes: ['Addresses'],
  baseQuery,
  endpoints: (builder) => ({
    getAddress: builder.query<CustomerAddressResult, void>({
      providesTags: ['Addresses'],
      query: () => ({
        url: '/functions/v1/customer-addresses',
        method: 'GET',
      }),
    }),
    addAddress: builder.mutation<Address, AddressPayload>({
      invalidatesTags: ['Addresses'],
      query: (values) => ({
        url: '/functions/v1/customer-addresses',
        method: 'POST',
        body: values,
      }),
    }),
    updateAddress: builder.mutation<Address, AddressPayload & { id: string }>({
      invalidatesTags: ['Addresses'],
      query: (values) => ({
        url: '/functions/v1/customer-addresses',
        method: 'PUT',
        body: values,
      }),
    }),
    deleteAddress: builder.mutation<void, string>({
      invalidatesTags: ['Addresses'],
      query: (address_id) => ({
        url: `/functions/v1/customer-addresses?id=${address_id}`,
        method: 'DELETE',
      }),
    }),
    getDeliveryLocations: builder.query<DeliveryZonesResponse, void>({
      query: () => ({
        url: `/functions/v1/get-delivery-locations?tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useGetAddressQuery,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useAddAddressMutation,
  useGetDeliveryLocationsQuery,
} = AddressesSlice;
