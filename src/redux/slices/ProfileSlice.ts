// Atlas Mobile - ProfileSlice
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/slices/ProfileSlice.tsx

import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { Customer } from '../../types';

import { TENANT_ID } from '../../config/env';

export interface CustomerProfileResult {
  success: boolean;
  customer: Customer;
}

export interface UpdateProfilePayload {
  full_name?: string;
  email?: string;
  phone_number?: string;
}

export interface AvatarUploadResponse {
  success: boolean;
  customer: Customer;
}

export const ProfileSlice = createApi({
  reducerPath: 'ProfileSlice',
  tagTypes: ['Profile'],
  baseQuery,
  endpoints: (builder) => ({
    getProfile: builder.query<CustomerProfileResult, void>({
      providesTags: ['Profile'],
      query: () => ({
        url: `/functions/v1/get-customer?tenant_id=${TENANT_ID}`,
        method: 'GET',
      }),
    }),
    updateProfile: builder.mutation<CustomerProfileResult, UpdateProfilePayload>({
      invalidatesTags: ['Profile'],
      query: (values) => ({
        url: `/functions/v1/update-customer-profile?tenant_id=${TENANT_ID}`,
        method: 'POST',
        body: {
          updates: values,
        },
      }),
    }),
    updateProfileAvatar: builder.mutation<AvatarUploadResponse, string>({
      invalidatesTags: ['Profile'],
      query: (imageBase64) => ({
        url: `/functions/v1/upload-avatar?tenant_id=${TENANT_ID}`,
        method: 'POST',
        body: {
          image_base64: imageBase64,
        },
      }),
    }),
    deleteProfileAvatar: builder.mutation<CustomerProfileResult, void>({
      invalidatesTags: ['Profile'],
      query: () => ({
        url: `/functions/v1/update-customer-profile?tenant_id=${TENANT_ID}`,
        method: 'POST',
        body: {
          updates: { avatar_url: null },
        },
      }),
    }),
    deleteProfile: builder.mutation<CustomerProfileResult, void>({
      query: () => ({
        url: `/functions/v1/delete-account?tenant_id=${TENANT_ID}`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateProfileAvatarMutation,
  useDeleteProfileAvatarMutation,
  useDeleteProfileMutation,
} = ProfileSlice;