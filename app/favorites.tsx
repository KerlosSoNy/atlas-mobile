import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { BackHeader } from '@/components/BackHeader';
import { SignInGate } from '@/components/auth/SignInGate';

/** Opened from the profile menu (it was a tab before). Sign-in required, like the web drawer. */
export default function FavoritesScreen() {
  const { t } = useTranslation('nav');

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <BackHeader title={t('favoritesDrawer.title')} />
      <SignInGate>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-center text-base text-muted">{t('favoritesDrawer.empty')}</Text>
        </View>
      </SignInGate>
    </SafeAreaView>
  );
}
