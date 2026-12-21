// Atlas Mobile - Base Query Configuration
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/baseQuery.ts

import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { API_URL as API_BASE, API_KEY, TENANT_ID } from '../config/env';
import { getOrCreateSessionId } from '../lib/sessionStorage';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: async (headers, { arg }) => {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      const language = await AsyncStorage.getItem('app_locale') || 'en';
      const url = typeof arg === 'string' ? arg : (arg as FetchArgs).url;

      if (token && !url.split('/').includes('rest')) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      headers.set('Accept', 'application/json');
      // A request may pin its own language (CMS pages are read in en, then localized).
      if (!headers.has('Accept-Language')) headers.set('Accept-Language', language);
      headers.set('apikey', API_KEY);
      headers.set('tenant_id', TENANT_ID);
    } catch {
      // Fallback headers
      headers.set('Accept', 'application/json');
      headers.set('apikey', API_KEY);
      headers.set('tenant_id', TENANT_ID);
    }

    return headers;
  },
});

// Several slices build their request asynchronously (they read customer_id /
// acquisition context from storage), so a query may return a Promise.
// RTK Query passes that through untouched; resolve it here before fetching.
export type QueryArgs = string | FetchArgs;

const baseQuery: BaseQueryFn<
  QueryArgs | Promise<QueryArgs>,
  unknown,
  FetchBaseQueryError
> = async (rawArgs, api, extraOptions) => {
  try {
    const args = await rawArgs;
    const token = await SecureStore.getItemAsync('access_token');
    let processedArgs = args;

    if (!token && typeof args !== 'string') {
      const method = args.method?.toUpperCase() || 'GET';

      if (method !== 'GET' && method !== 'HEAD') {
        // Guests need a session_id so the server can keep their cart (web: getGuestSessionId).
        const sessionId = await getOrCreateSessionId();
        processedArgs = {
          ...args,
          body:
            args.body instanceof FormData
              ? (() => {
                  const formData = args.body;
                  formData.append('session_id', sessionId);
                  return formData;
                })()
              : {
                  ...((args.body || {}) as Record<string, unknown>),
                  session_id:
                    (args.body as Record<string, unknown> | undefined)
                      ?.session_id ?? sessionId,
                },
        };
      }
    }

    return await rawBaseQuery(processedArgs, api, extraOptions);
  } catch (error) {
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: String(error),
      } as FetchBaseQueryError,
    };
  }
};

export default baseQuery;