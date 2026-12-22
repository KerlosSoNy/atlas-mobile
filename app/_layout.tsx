import '../global.css';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { persistor, resetAllApiState, store } from '../src/redux/store';
import i18n, { loadSavedLanguage } from '../src/i18n/i18n';
import { useIsRTL } from '../src/i18n/useIsRTL';
import { loadSavedTheme, useThemeColors } from '../src/lib/theme';
import { loadAuthSession, setUnauthorizedHandler } from '../src/lib/sessionStorage';
import { AppErrorBoundary } from '../src/components/AppErrorBoundary';

// expo-router shows this when any screen throws while rendering.
export const ErrorBoundary = AppErrorBoundary;

// Keep the native splash up until the saved language, theme and session are read,
// so the first screen does not flash in the wrong language, theme or signed-out state.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Never keep the splash longer than this, even if storage hangs.
const STARTUP_TIMEOUT_MS = 3000;

// When the token expires or the server answers 401, the token is already
// cleared; finish the sign-out as LogoutButton does: drop cached data, go Home.
// Registered at module load so it is in place before the first request.
setUnauthorizedHandler(() => {
  resetAllApiState(store.dispatch);
  try {
    router.replace('/');
  } catch (error) {
    console.warn('Could not go Home after sign-out', error);
  }
});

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

  const [ready, setReady] = useState(false);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const timer = setTimeout(finish, STARTUP_TIMEOUT_MS);
    Promise.allSettled([loadSavedLanguage(), loadSavedTheme(), loadAuthSession()]).then(finish);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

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

  // The native splash is still showing; render nothing under it.
  if (!ready) return null;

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
