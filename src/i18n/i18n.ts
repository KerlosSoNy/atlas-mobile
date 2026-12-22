// Atlas Mobile - i18n Configuration
// Each top-level key of the locale JSON is a namespace, so both
// useTranslation('nav') + t('links.home') and t('nav.links.home') work.

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { icuFormat } from './icu';
import en from './locales/en.json';
import ar from './locales/ar.json';

export const LOCALE_STORAGE_KEY = 'app_locale';
/** Old reload marker; only removed now. */
const LEGACY_RTL_RELOAD_KEY = 'rtl_reload';
export const SUPPORTED_LANGUAGES = ['en', 'ar'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const isSupported = (lng?: string | null): lng is AppLanguage =>
  !!lng && (SUPPORTED_LANGUAGES as readonly string[]).includes(lng);

const toNamespaces = (messages: Record<string, unknown>) => ({
  translation: messages,
  ...messages,
});

const resources = {
  en: toNamespaces(en),
  ar: toNamespaces(ar),
};

const deviceLanguage = Localization.getLocales()[0]?.languageCode;
const initialLanguage: AppLanguage = isSupported(deviceLanguage) ? deviceLanguage : 'en';

// Locale strings use ICU syntax ({name}, plural, select), as in the web app.
i18n.use(icuFormat).use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  ns: ['translation', ...Object.keys(en)],
  defaultNS: 'translation',
  interpolation: { escapeValue: false },
  returnNull: false,
});

/** True when the language is written right to left. */
export const isRTLLanguage = (lng?: string | null): boolean => !!lng && lng.startsWith('ar');

/**
 * Saves the direction for the native side (text input, system views). The layout itself
 * flips at once through the root `direction` style (see useIsRTL), so no reload is needed.
 */
function applyNativeDirection(lng: AppLanguage): void {
  const rtl = isRTLLanguage(lng);
  I18nManager.allowRTL(rtl);
  if (I18nManager.isRTL !== rtl) I18nManager.forceRTL(rtl);
}

let savedLanguageLoad: Promise<void> | null = null;

/**
 * Loads the saved language (if any) on startup. It reads storage once; later calls
 * get the same promise, so baseQuery can await it before the first request.
 */
export function loadSavedLanguage(): Promise<void> {
  savedLanguageLoad ??= readSavedLanguage();
  return savedLanguageLoad;
}

async function readSavedLanguage(): Promise<void> {
  try {
    // Remove the old reload marker left by earlier versions.
    AsyncStorage.removeItem(LEGACY_RTL_RELOAD_KEY);
    const saved = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
    const lng = isSupported(saved) ? saved : initialLanguage;
    if (lng !== i18n.language) await i18n.changeLanguage(lng);
    applyNativeDirection(lng);
  } catch {
    // keep the device language
  }
}

/** Changes and saves the app language. The layout direction follows at once. */
export async function setAppLanguage(lng: AppLanguage): Promise<void> {
  await AsyncStorage.setItem(LOCALE_STORAGE_KEY, lng);
  await i18n.changeLanguage(lng);
  applyNativeDirection(lng);
}

export default i18n;
