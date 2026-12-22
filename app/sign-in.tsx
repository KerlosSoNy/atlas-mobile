import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LoginForm } from '@/components/auth/LoginForm';
import { useThemeColors } from '@/lib/theme';

/**
 * Sign-in screen for flows that need an account (for example from checkout).
 * It is the web's sign-in dialog: both steps (phone, then code) live here,
 * so there is no separate verify route. It closes after a successful sign-in.
 */
export default function SignInScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('auth');

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-background">
      <View className="flex-row justify-end px-4 pt-2">
        <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={close} hitSlop={12}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <LoginForm onSuccess={close} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
