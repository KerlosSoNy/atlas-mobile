import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { LoginForm } from '@/components/auth/LoginForm';
import { ProfileMenu } from '@/components/ProfileMenu';
import { LogoutButton } from '@/components/auth/LogoutButton';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import { useThemeColors } from '@/lib/theme';

// Same as the web dashboard `firstName()`: the first word of the full name.
const firstName = (name?: string | null) => name?.trim().split(/\s+/)[0] ?? '';

export default function ProfileScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const signedIn = useIsSignedIn();
  const { data, isLoading, isError, refetch } = useGetProfileQuery(undefined, {
    skip: !signedIn,
  });
  const name = firstName(data?.customer?.name);
  const failed = isError || (data !== undefined && !data.success);

  if (signedIn === null) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  // The web never shows the dashboard to a guest (src/proxy.ts sends /profile to the
  // sign-in dialog). Here the tab shows the same sign-in form; after a successful sign-in
  // notifyAuthChanged() flips `signedIn` and the dashboard below renders.
  if (!signedIn) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-background">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <ScrollView
            contentContainerClassName="flex-grow justify-center px-6 py-8"
            keyboardShouldPersistTaps="handled"
          >
            <LoginForm />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <ScrollView className="flex-1">
        <View className="border-b border-line p-6">
          {isLoading ? (
            <ActivityIndicator color={colors.primary} className="self-start" />
          ) : (
            <Text className="text-2xl font-bold text-ink">
              {name ? t('welcome', { name }) : t('welcomeGuest')}
            </Text>
          )}
          {failed ? (
            <View className="mt-3 flex-row items-center gap-3">
              <Text className="flex-1 text-sm text-muted">
                {t('loadFailed', { ns: 'common' })}
              </Text>
              <Pressable onPress={() => { refetch(); }} hitSlop={8}>
                <Text className="text-sm font-semibold text-primary">
                  {t('retry', { ns: 'common' })}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
        <View className="p-4">
          <Text className="text-lg font-semibold text-ink">{t('overview.title')}</Text>
        </View>
        <View className="px-4 pb-6">
          <ProfileMenu />
        </View>
        <View className="px-4 pb-8">
          <LogoutButton />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
