import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { clearAccessToken, clearCustomerId } from '@/lib/sessionStorage';
import { resetAllApiState, type AppDispatch } from '@/redux/store';
import { notifyAuthChanged } from '@/hooks/useIsSignedIn';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

/**
 * Log out, like the web's `useLogout()`: no confirmation, clear the session,
 * drop every cached API response, then go to Home.
 */
export function LogoutButton() {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const { t } = useTranslation('dashboard');
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      // Same as the web: drop the auth token and customer id, keep the guest session_id.
      await Promise.all([clearAccessToken(), clearCustomerId()]);
      resetAllApiState(dispatch);
      notifyAuthChanged();
      router.replace('/');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={logout}
      className="flex-row items-center gap-3 rounded-2xl border border-line bg-background px-4 py-4"
    >
      <Ionicons
        name="log-out-outline"
        size={22}
        color={colors.primary}
        style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
      />
      <Text className="flex-1 text-base font-semibold text-primary">{t('logout')}</Text>
    </Pressable>
  );
}
