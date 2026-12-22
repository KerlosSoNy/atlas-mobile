// Atlas Mobile - Base Query Configuration
// Based on the web's src/redux/baseQuery.ts (../atlas).

import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';

import { API_URL as API_BASE, API_KEY, TENANT_ID } from '../config/env';
import i18n, { loadSavedLanguage } from '../i18n/i18n';
import {
  getAccessToken,
  getOrCreateSessionId,
  handleUnauthorized,
  signOutLocally,
} from '../lib/sessionStorage';

function urlOf(arg: unknown): string {
  if (typeof arg === 'string') return arg;
  return (arg as FetchArgs | undefined)?.url ?? '';
}

/** Supabase table reads (`/rest/v1/...`) go out without the customer token, as on the web. */
function isRestUrl(url: string): boolean {
  return url.split('/').includes('rest');
}

type FormDataPart = { fieldName: string; string?: string; uri?: string; type?: string; name?: string };

/** A copy of the caller's FormData, so adding session_id never changes it (a retry would add it twice). */
function copyFormData(source: FormData): FormData {
  const copy = new FormData();
  const rnParts = (source as unknown as { getParts?: () => FormDataPart[] }).getParts?.();
  if (rnParts) {
    // React Native: a part is a string value, or a file ({ uri, type, name }).
    for (const part of rnParts) {
      if (part.string !== undefined) copy.append(part.fieldName, part.string);
      else copy.append(part.fieldName, { uri: part.uri, type: part.type, name: part.name } as unknown as Blob);
    }
    return copy;
  }
  source.forEach((value, key) => copy.append(key, value));
  return copy;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: async (headers, { arg }) => {
    try {
      // The saved language is read once at startup; wait for it so the first
      // requests do not go out in the device language by mistake.
      await loadSavedLanguage();
      const token = await getAccessToken();
      const language = i18n.language || 'en';
      const url = urlOf(arg);

      if (token && !isRestUrl(url)) {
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
    const token = await getAccessToken();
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
                  const formData = copyFormData(args.body);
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

    const result = await rawBaseQuery(processedArgs, api, extraOptions);

    // The server no longer accepts the token (expired or revoked): sign out
    // locally, then the handler from app/_layout.tsx resets the caches and goes Home.
    if (result.error?.status === 401 && token && !isRestUrl(urlOf(args))) {
      await signOutLocally();
      handleUnauthorized();
    }

    return result;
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