import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { pushOnce } from '@/lib/navigation';

import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { LogoutButton } from '@/components/auth/LogoutButton';
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateProfileAvatarMutation,
  useDeleteProfileMutation,
} from '@/redux/slices/ProfileSlice';
import { Image } from 'expo-image';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AccountScreen() {
  const { t } = useTranslation('dashboard');
  const router = useRouter();
  const signedIn = useIsSignedIn();

  // Fetch customer profile
  const { data, isLoading, isError } = useGetProfileQuery(undefined, {
    skip: !signedIn,
  });

  // Mutate profile
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  // Mutate avatar
  const [, { isLoading: isUploading }] = useUpdateProfileAvatarMutation();

  // Delete account
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteProfileMutation();

  // Form state - initialized from profile data
  const [name, setName] = useState<string>(data?.customer?.full_name ?? '');
  const [email, setEmail] = useState<string>(data?.customer?.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  // Derived state
  const customer = data?.customer;
  const avatar = data?.customer?.avatar_url ?? null;
  const profileData = data?.customer;
  const dirty = name !== (profileData?.full_name ?? '') || email !== (profileData?.email ?? '');

  // Update form state when profile data changes (e.g., after successful save or password reset)
  const updateFormFromProfile = React.useCallback(() => {
    if (profileData) {
      setName(profileData.full_name ?? '');
      setEmail(profileData.email ?? '');
      setErrors({});
    }
  }, [profileData]);

  // Loading states
  if (signedIn === null) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('account.title')} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#D7141A" />
        </View>
      </SafeAreaView>
    );
  }

  if (!signedIn) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('account.title')} />
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="lock-closed" size={64} color="#6B7280" className="mb-4" />
          <Text className="text-ink text-lg font-medium text-center mb-2">
            {t('account.personalText')}
          </Text>
          <Text className="text-muted text-base text-center mb-6">
            {t('account.signIn')}
          </Text>
          <Button
            title={t('account.signIn')}
            onPress={() => pushOnce('/sign-in')}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('account.title')} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#D7141A" />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !customer) {
    return (
      <SafeAreaView className="flex-1 bg-page">
        <BackHeader title={t('account.title')} />
        <View className="flex-1 items-center justify-center px-4">
          <Ionicons name="alert-circle" size={64} color="#EF4444" className="mb-4" />
          <Text className="text-ink text-lg font-medium text-center mb-2">
            {t('account.errors.loadProfile')}
          </Text>
          <Text className="text-muted text-base text-center mb-6">
            {t('account.errors.loadProfile')}
          </Text>
          <Button
            title={t('account.errors.loadProfile')}
            onPress={() => {}}
          />
        </View>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = t('account.errors.name');
    if (email && !EMAIL_RE.test(email.trim())) next.email = t('account.errors.email');
    setErrors(next);

    if (Object.keys(next).length) return;

    try {
      await updateProfile({
        full_name: name.trim(),
        email: email.trim() || undefined,
      }).unwrap();
      Alert.alert(t('account.saved'), t('account.saved'));
      updateFormFromProfile();
    } catch (err: any) {
      Alert.alert(t('account.saveFailed'), err?.data?.message || t('account.saveFailed'));
    }
  };

  const handleAvatarUpload = () => {
    // Note: Full avatar upload requires expo-image-picker or similar
    // For now, show a message explaining how to upload
    Alert.alert(
      t('account.photoTitle'),
      t('account.photoText'),
      [
        { text: t('account.cancel'), style: 'cancel' },
        {
          text: t('account.upload'),
          onPress: () => {
            // This would open the image picker
            // For now, we'll need to install expo-image-picker
            Alert.alert(t('account.uploadMessage'), '');
          }
        }
      ]
    );
  };

  const isSavingOrUploading = isSaving || isUploading;

  return (
    <SafeAreaView className="flex-1 bg-page">
      <BackHeader title={t('account.title')} />
      <ScrollView className="flex-1 px-4">
        {/* Personal Information Section */}
        <View className="pt-6 pb-4 border-b border-line">
          <Text className="text-ink text-2xl font-bold text-center">{t('account.title')}</Text>
        </View>

        <View className="py-4">
          <Text className="text-ink font-semibold mb-3">{t('account.personalTitle')}</Text>
          <Text className="text-muted text-sm mb-4">{t('account.personalText')}</Text>

          <View className="space-y-3">
            <View>
              <Text className="text-muted text-xs mb-1">{t('account.name')}</Text>
              <Input
                value={name}
                onChangeText={setName}
                placeholder={t('account.name')}
                error={errors.name}
              />
            </View>

            <View>
              <Text className="text-muted text-xs mb-1">{t('account.phone')}</Text>
              <View className="bg-surface border border-line rounded-xl p-3">
                <Text className="text-ink">{customer.phone_number}</Text>
              </View>
            </View>

            <View>
              <Text className="text-muted text-xs mb-1">{t('account.email')}</Text>
              <Input
                value={email}
                onChangeText={setEmail}
                placeholder={t('account.email')}
                keyboardType="email-address"
                error={errors.email}
              />
            </View>
          </View>
        </View>

        {/* Profile Photo Section */}
        <View className="py-4 border-b border-line">
          <Text className="text-ink font-semibold mb-3">{t('account.photoTitle')}</Text>
          <Text className="text-muted text-sm mb-4">{t('account.photoText')}</Text>

          <Pressable onPress={handleAvatarUpload} className="bg-surface border border-line rounded-xl p-4 items-center">
            {avatar ? (
              <Image
                source={{ uri: avatar }}
                style={{ width: 80, height: 80, borderRadius: 40 }}
                contentFit="cover"
              />
            ) : (
              <View className="w-20 h-20 rounded-full bg-muted items-center justify-center">
                <Ionicons name="person" size={40} color="#6B7280" />
              </View>
            )}
            <View className="mt-3">
              <Text className="text-muted text-sm">{isSavingOrUploading ? t('account.saving') : t('account.upload')}</Text>
            </View>
            <Text className="text-muted text-xs mt-1">{t('account.photoRules')}</Text>
          </Pressable>
        </View>

        {/* Save Buttons */}
        <View className="py-4">
          <Button
            title={t('account.save')}
            onPress={handleSave}
            disabled={!dirty || isLoading || isSavingOrUploading}
          />
        </View>

        {/* Privacy Note */}
        <View className="py-4 border-b border-line">
          <Text className="text-muted text-xs text-center px-4">
            {t('account.private')}
          </Text>
        </View>

        {/* Delete Account Button */}
        <View className="py-4 border-b border-line">
          <Pressable
            onPress={() => {
              Alert.alert(
                t('account.deleteAccountTitle'),
                t('account.deleteAccountText'),
                [
                  { text: t('account.cancel'), style: 'cancel' },
                  {
                    text: t('account.deleteAccountConfirm'),
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await deleteAccount().unwrap();
                        Alert.alert(t('account.deleteAccountDeleted'), t('account.accountDeleted'));
                        router.replace('/sign-in');
                      } catch (err: any) {
                        Alert.alert(t('account.deleteAccountFailed'), err?.data?.message || t('account.deleteAccountFailed'));
                      }
                    },
                  },
                ]
              );
            }}
            disabled={isDeleting}
            className="py-2"
          >
            <Text className={`text-base font-medium ${isDeleting ? 'text-muted' : 'text-red-600'}`}>
              {isDeleting ? t('account.deleting') : t('account.deleteAccount')}
            </Text>
          </Pressable>
        </View>

        {/* Logout Button */}
        <View className="py-4">
          <LogoutButton />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}