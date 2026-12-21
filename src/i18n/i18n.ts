// Atlas Mobile - i18n Configuration
// Each top-level key of the locale JSON is a namespace, so both
// useTranslation('nav') + t('links.home') and t('nav.links.home') work.

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { DevSettings, I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { icuFormat } from './icu';
import en from './locales/en.json';
import ar from './locales/ar.json';

export const LOCALE_STORAGE_KEY = 'app_locale';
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

/** Applies the layout direction. Returns true if a restart is needed for it to take effect. */
function applyDirection(lng: AppLanguage): boolean {
  const shouldBeRTL = lng === 'ar';
  I18nManager.allowRTL(shouldBeRTL);
  if (I18nManager.isRTL !== shouldBeRTL) {
    I18nManager.forceRTL(shouldBeRTL);
    return true;
  }
  return false;
}

/** Loads the saved language (if any) on startup. */
export async function loadSavedLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
    const lng = isSupported(saved) ? saved : initialLanguage;
    if (lng !== i18n.language) await i18n.changeLanguage(lng);
    applyDirection(lng);
  } catch {
    // keep the device language
  }
}

/**
 * Changes and saves the app language. RTL changes need a reload: done automatically
 * in development; in production builds the user must restart the app.
 * Returns true when a restart is still required.
 */
export async function setAppLanguage(lng: AppLanguage): Promise<boolean> {
  await AsyncStorage.setItem(LOCALE_STORAGE_KEY, lng);
  await i18n.changeLanguage(lng);
  const needsRestart = applyDirection(lng);
  if (needsRestart && __DEV__) {
    DevSettings.reload();
    return false;
  }
  return needsRestart;
}

export default i18n;
