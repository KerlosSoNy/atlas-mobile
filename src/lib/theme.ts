import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme, useColorScheme } from 'nativewind';

// App theme: follows the device ("system") or is forced to light or dark.
// The colour values live in global.css (`:root` / `.dark:root`); NativeWind
// switches them with `colorScheme.set()` (darkMode: 'class' in tailwind.config.js).

export const THEME_STORAGE_KEY = 'app_theme';
export const APP_THEMES = ['system', 'light', 'dark'] as const;
export type AppTheme = (typeof APP_THEMES)[number];

const isTheme = (value?: string | null): value is AppTheme =>
  !!value && (APP_THEMES as readonly string[]).includes(value);

/** The saved theme, or "system" when nothing is saved. */
export async function getSavedTheme(): Promise<AppTheme> {
  try {
    const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

/** Applies the saved theme on startup. */
export async function loadSavedTheme(): Promise<void> {
  colorScheme.set(await getSavedTheme());
}

/** Saves and applies a theme. */
export async function setAppTheme(theme: AppTheme): Promise<void> {
  colorScheme.set(theme);
  await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
}

// Raw colours for props that cannot take a className (icons, navigation, ActivityIndicator).
// Same values as the CSS variables in global.css.
// Brand colours that do not change with the scheme (tailwind.config.js tokens).
const BRAND = {
  onPrimary: '#FFFFFF', // text and icons on bg-primary / bg-danger
  danger: '#EF4444',
  success: '#00A991',
  green: '#02AF66',
};

const LIGHT = {
  ...BRAND,
  primary: '#D7141A',
  ink: '#101828',
  muted: '#747982',
  iconMuted: '#9DA0A7',
  background: '#FFFFFF',
  page: '#F9FAFB',
  line: '#EAECF0',
};

const DARK: typeof LIGHT = {
  ...BRAND,
  primary: '#D7141A',
  ink: '#F3F4F6',
  muted: '#9CA3AF',
  iconMuted: '#6B7280',
  background: '#111827',
  page: '#0B0F19',
  line: '#374151',
};

export type ThemeColors = typeof LIGHT & { isDark: boolean };

// Stable objects, so hooks that depend on the colours only re-run when the scheme changes.
const LIGHT_COLORS: ThemeColors = { ...LIGHT, isDark: false };
const DARK_COLORS: ThemeColors = { ...DARK, isDark: true };

/** The active colour scheme and its raw colours. */
export function useThemeColors(): ThemeColors {
  const { colorScheme: scheme } = useColorScheme();
  return scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}
