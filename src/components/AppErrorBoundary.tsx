import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ErrorBoundaryProps } from 'expo-router';
import i18n from '@/i18n/i18n';

// Shown by expo-router when a screen throws while rendering.
// The root boundary renders outside the app providers (Redux, I18nextProvider),
// so this screen reads text straight from the i18n instance and uses no store hooks.
export function AppErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.warn('Screen crashed', error);
  }, [error]);

  const t = (key: string) => i18n.t(key, { ns: 'common' });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-ink text-xl font-bold text-center mb-2">{t('crashTitle')}</Text>
        <Text className="text-muted text-base text-center mb-6">{t('crashText')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={retry}
          className="bg-primary rounded-xl px-6 py-3 active:opacity-80"
        >
          <Text className="text-white font-semibold">{t('retry')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
