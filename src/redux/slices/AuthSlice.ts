// Atlas Mobile - AuthSlice: phone + OTP sign-in (atlas/src/app/[locale]/(auth)/sign-in).
import { createApi } from '@reduxjs/toolkit/query/react';
import baseQuery from '../baseQuery';
import { TENANT_ID } from '../../config/env';

export type SendOtpResponse = { success: boolean; message?: string };
export type VerifyOtpResponse = {
  success: boolean;
  message?: string;
  session?: { token: string; expiresAt?: string; customerId?: string };
};

export const AuthSlice = createApi({
  reducerPath: 'AuthSlice',
  baseQuery,
  endpoints: (builder) => ({
    sendOtp: builder.mutation<SendOtpResponse, { phone: string }>({
      query: ({ phone }) => ({ url: '/functions/v1/send-otp', method: 'POST', body: { phone, tenantId: TENANT_ID } }),
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, { phone: string; code: string; name?: string }>({
      query: ({ phone, code, name }) => ({
        url: '/functions/v1/verify-otp',
        method: 'POST',
        body: { phone, code, name, tenantId: TENANT_ID },
      }),
    }),
  }),
});

export const { useSendOtpMutation, useVerifyOtpMutation } = AuthSlice;
