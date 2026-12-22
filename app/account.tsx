import { useState, type ReactNode } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { pushOnce } from '@/lib/navigation';

import { BackHeader } from '@/components/BackHeader';
import { Toast } from '@/components/Toast';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import { useThemeColors } from '@/lib/theme';

import { Button } from '@/components/Button';
import { AccountForm } from '@/components/account/AccountForm';
import type { ShowToast, ToastState } from '@/components/account/accountShared';

export default function AccountScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { t: tc } = useTranslation('common');
  const signedIn = useIsSignedIn();
  const { data, isLoading, isError, refetch } = useGetProfileQuery(undefined, { skip: !signedIn });

  const [toast, setToast] = useState<ToastState | null>(null);
  const showToast: ShowToast = (message, type) => setToast({ message, type });

  const customer = data?.customer;

  let body: ReactNode;
  if (signedIn === null || (signedIn && isLoading)) {
    body = (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else if (!signedIn) {
    body = (
      <View className="flex-1 items-center justify-center px-6">
        <Ionicons name="lock-closed-outline" size={40} color={colors.iconMuted} />
        <Text className="mt-3 text-center text-muted">{t('account.private')}</Text>
        <View className="mt-4 w-full">
          <Button title={t('account.signIn')} onPress={() => pushOnce('/sign-in')} />
        </View>
      </View>
    );
  } else if (isError || !customer) {
    body = (
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-center text-muted">{t('account.errors.loadProfile')}</Text>
        <Pressable onPress={() => { refetch(); }} className="mt-4 rounded-lg bg-primary px-5 py-2.5">
          <Text className="font-semibold text-white">{tc('retry')}</Text>
        </Pressable>
      </View>
    );
  } else {
    body = <AccountForm key={customer.id} customer={customer} showToast={showToast} />;
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <BackHeader title={t('account.title')} />
      {body}
      <Toast
        message={toast?.message ?? ''}
        type={toast?.type ?? 'success'}
        visible={!!toast}
        onVisibleChange={(v) => { if (!v) setToast(null); }}
      />
    </SafeAreaView>
  );
}
