import { Text, View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

export default function NotFoundScreen() {
  const { t } = useTranslation('NotFound');

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center p-6">
        <Text className="mb-6 text-center text-lg text-gray-500">
          {t('description', 'This page could not be found.')}
        </Text>
        <Link href="/" className="rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white">
          {t('backHome', 'Back to home')}
        </Link>
      </View>
    </SafeAreaView>
  );
}
