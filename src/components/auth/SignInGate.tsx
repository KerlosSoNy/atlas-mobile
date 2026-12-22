import type { ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { LoginForm } from './LoginForm';
import { useThemeColors } from '@/lib/theme';

/**
 * Shows its children only to a signed-in customer. A guest sees the sign-in form in their place;
 * after sign-in, `notifyAuthChanged()` re-renders this into the children.
 * Web: the favourites and library drawers are "Sign-in required".
 */
export function SignInGate({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  const signedIn = useIsSignedIn();

  if (signedIn === null) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!signedIn) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-8" keyboardShouldPersistTaps="handled">
          <LoginForm />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return <>{children}</>;
}
