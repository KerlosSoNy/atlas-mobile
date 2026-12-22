import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { pushOnce } from '@/lib/navigation';
import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useThemeColors } from '@/lib/theme';

/**
 * Page frame for account screens: back header, then a spinner while the sign-in
 * state loads, a sign-in prompt for guests, or the children for signed-in users.
 * The backend does not protect these endpoints (issue B8), so the app gates them.
 */
export function SignedInScreen({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const signedIn = useIsSignedIn();

  return (
    <SafeAreaView className="flex-1 bg-page" edges={['top']}>
      <BackHeader title={title} />
      {signedIn === null ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !signedIn ? (
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="lock-closed" size={64} color={colors.muted} />
          <Text className="mb-6 mt-4 text-center text-lg font-medium text-ink">{t('account.personalText')}</Text>
          <Button title={t('account.signIn')} onPress={() => pushOnce('/sign-in' as Href)} />
        </View>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}
