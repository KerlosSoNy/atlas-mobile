import '../global.css';
import { useEffect, useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { persistor, store } from '../src/redux/store';
import i18n, { loadSavedLanguage } from '../src/i18n/i18n';
import { useIsRTL } from '../src/i18n/useIsRTL';
import { loadSavedTheme, useThemeColors } from '../src/lib/theme';

/**
 * Sets the layout direction from the app language, so Arabic is RTL at once
 * (no reload, works in Expo Go). Every child inherits it.
 */
function DirectionRoot({ children }: { children: ReactNode }) {
  const isRTL = useIsRTL();
  return <View style={{ flex: 1, direction: isRTL ? 'rtl' : 'ltr' }}>{children}</View>;
}

export default function RootLayout() {
  const colors = useThemeColors();

  useEffect(() => {
    loadSavedLanguage();
    loadSavedTheme();
  }, []);

  // Navigation colours follow the app theme, so screens without a background class are not white in dark mode.
  const navTheme = useMemo(() => {
    const base = colors.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.ink,
        border: colors.line,
      },
    };
  }, [colors]);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <I18nextProvider i18n={i18n}>
          <SafeAreaProvider>
            <ThemeProvider value={navTheme}>
              <StatusBar style={colors.isDark ? 'light' : 'dark'} />
              <DirectionRoot>
                <Stack screenOptions={{ headerShown: false, animation: 'slide_from_bottom', contentStyle: { backgroundColor: colors.background } }}>
                  <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                  <Stack.Screen name="+not-found" options={{ animation: 'fade' }} />
                </Stack>
              </DirectionRoot>
            </ThemeProvider>
          </SafeAreaProvider>
        </I18nextProvider>
      </PersistGate>
    </Provider>
  );
}
