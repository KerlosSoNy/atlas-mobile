// Atlas Mobile - Acquisition Utilities
// Migrated from /Users/kero/Work/o-projects/atlas/src/lib/acquisition.ts
// Adapted for React Native mobile with AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';

const UTM_PREFIX = '__acq_';

/** Get acquisition session ID from AsyncStorage */
export async function getAcquisitionSessionId(): Promise<string | undefined> {
  const sessionId = await AsyncStorage.getItem('session_id');
  return sessionId || undefined;
}

/** Get acquisition UTM parameters from AsyncStorage */
export async function getAcquisitionUtm(): Promise<Record<string, string>> {
  const utm: Record<string, string> = {};

  try {
    const utmSource = await AsyncStorage.getItem(`${UTM_PREFIX}utm_source`);
    const utmMedium = await AsyncStorage.getItem(`${UTM_PREFIX}utm_medium`);
    const utmCampaign = await AsyncStorage.getItem(`${UTM_PREFIX}utm_campaign`);

    if (utmSource) utm.utm_source = utmSource;
    if (utmMedium) utm.utm_medium = utmMedium;
    if (utmCampaign) utm.utm_campaign = utmCampaign;
  } catch {
    // Ignore errors
  }

  return utm;
}

type AcquisitionContext = {
  session_id?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

/** Merge the acquisition session id + any known UTM params into a request body. */
export async function withAcquisitionContext<T extends Record<string, unknown>>(
  body: T,
): Promise<T & AcquisitionContext> {
  const [sessionId, utmSource, utmMedium, utmCampaign] = await Promise.all([
    getAcquisitionSessionId(),
    AsyncStorage.getItem(`${UTM_PREFIX}utm_source`),
    AsyncStorage.getItem(`${UTM_PREFIX}utm_medium`),
    AsyncStorage.getItem(`${UTM_PREFIX}utm_campaign`),
  ]);

  return {
    ...body,
    ...((utmSource || utmMedium || utmCampaign) ? {
      utm_source: utmSource || undefined,
      utm_medium: utmMedium || undefined,
      utm_campaign: utmCampaign || undefined,
    } : {}),
    ...(sessionId ? { session_id: sessionId } : {}),
  };
}

/** Header form of the same session id, for APIs that read `x-session-id`. */
export async function acquisitionHeaders(): Promise<Record<string, string>> {
  const sessionId = await getAcquisitionSessionId();
  return sessionId ? { 'x-session-id': sessionId } : {};
}