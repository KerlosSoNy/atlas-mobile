import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { pushOnce } from '@/lib/navigation';

import { BackHeader } from '@/components/BackHeader';
import { Button } from '@/components/Button';
import { Toast } from '@/components/Toast';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { LogoutButton } from '@/components/auth/LogoutButton';
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateProfileAvatarMutation,
  useDeleteProfileMutation,
} from '@/redux/slices/ProfileSlice';
import type { Customer } from '@/types';
import { useThemeColors } from '@/lib/theme';

// Same limits as the web AccountDetails: JPG or PNG, up to 5 MB.
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ToastState = { message: string; type: 'success' | 'error' };
type ShowToast = (message: string, type: 'success' | 'error') => void;

function errorMessage(err: unknown): string | undefined {
  const data = (err as { data?: { message?: unknown } } | undefined)?.data;
  return typeof data?.message === 'string' && data.message ? data.message : undefined;
}

export default function AccountScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const { t: tc } = useTranslation('common');
  const signedIn = useIsSignedIn();
  const { data, isLoading, isError, refetch } = useGetProfileQuery(undefined, { skip: !signedIn });

  const [toast, setToast] = useState<ToastState | null>(null);
  const showToast: ShowToast = (message, type) => setToast({ message, type });

  const customer = data?.customer;

  let body: React.ReactNode;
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

function AccountForm({ customer, showToast }: { customer: Customer; showToast: ShowToast }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const router = useRouter();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteProfileMutation();

  const [name, setName] = useState(customer.name ?? '');
  const [email, setEmail] = useState(customer.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const dirty = name.trim() !== (customer.name ?? '').trim() || email.trim() !== (customer.email ?? '').trim();
  const canSubmit = dirty && !saving;

  const onCancel = () => {
    setName(customer.name ?? '');
    setEmail(customer.email ?? '');
    setErrors({});
  };

  const onSave = async () => {
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = t('account.errors.name');
    if (email.trim() && !EMAIL_RE.test(email.trim())) next.email = t('account.errors.email');
    setErrors(next);
    if (next.name || next.email) return;
    try {
      await updateProfile({ name: name.trim(), email: email.trim() || null }).unwrap();
      showToast(t('account.saved'), 'success');
    } catch (err) {
      showToast(errorMessage(err) ?? t('account.saveFailed'), 'error');
    }
  };

  const onDelete = () => {
    Alert.alert(t('account.deleteAccountTitle'), t('account.deleteAccountConfirm'), [
      { text: t('account.cancel'), style: 'cancel' },
      {
        text: t('account.deleteAccount'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount().unwrap();
            router.replace('/sign-in');
          } catch {
            showToast(t('account.deleteAccountFailed'), 'error');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView className="flex-1 bg-page" contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
      <View className="rounded-2xl border border-line bg-background">
        <View className="p-4">
          <Text className="text-lg font-bold text-ink">{t('account.personalTitle')}</Text>
          <Text className="mt-1 text-sm text-muted">{t('account.personalText')}</Text>

          <AvatarUpload avatarUrl={customer.avatar_url ?? null} showToast={showToast} />

          <Field label={t('account.name')} error={errors.name}>
            <TextInput
              value={name}
              onChangeText={setName}
              className="rounded-lg border border-line bg-background px-3 py-3 text-ink"
              autoCapitalize="words"
            />
          </Field>

          <Field label={t('account.phone')} hint={t('account.phoneHint')}>
            <View className="rounded-lg border border-line bg-surface px-3 py-3">
              <Text className="text-hard-copy" style={{ direction: 'ltr', textAlign: 'left' }}>
                {customer.phone ?? ''}
              </Text>
            </View>
          </Field>

          <Field label={t('account.email')} error={errors.email}>
            <View className="flex-row items-center rounded-lg border border-line bg-background px-3">
              <Ionicons name="mail-outline" size={18} color={colors.iconMuted} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="example@info.com"
                placeholderTextColor={colors.iconMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 py-3 ps-2 text-ink"
              />
            </View>
          </Field>
        </View>

        <View className="flex-row gap-3 border-t border-line p-4">
          <Pressable
            onPress={onCancel}
            disabled={!dirty || saving}
            className={`flex-1 items-center rounded-lg border border-red-soft-line bg-red-soft py-3 ${!dirty || saving ? 'opacity-50' : ''}`}
          >
            <Text className="font-semibold text-primary">{t('account.cancel')}</Text>
          </Pressable>
          <Pressable
            onPress={onSave}
            disabled={!canSubmit}
            className={`flex-1 items-center rounded-lg bg-primary py-3 ${!canSubmit ? 'opacity-50' : ''}`}
          >
            <Text className="font-semibold text-white">{saving ? t('account.saving') : t('account.save')}</Text>
          </Pressable>
        </View>
      </View>

      <Pressable onPress={onDelete} disabled={deleting} className="mt-6 flex-row items-center gap-2 self-start">
        <Ionicons name="trash-outline" size={18} color={colors.primary} />
        <Text className="font-semibold text-primary">
          {deleting ? t('account.deleting') : t('account.deleteAccount')}
        </Text>
      </Pressable>
      <Text className="mt-1 text-sm text-muted">{t('account.deleteAccountText')}</Text>

      <View className="mt-6">
        <LogoutButton />
      </View>
    </ScrollView>
  );
}

function AvatarUpload({ avatarUrl, showToast }: { avatarUrl: string | null; showToast: ShowToast }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const [upload, { isLoading: uploading }] = useUpdateProfileAvatarMutation();
  const [preview, setPreview] = useState<string | null>(avatarUrl);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.base64) {
      showToast(t('account.photoFailed'), 'error');
      return;
    }
    const mime = asset.mimeType ?? 'image/jpeg';
    if (!TYPES.includes(mime)) {
      showToast(t('account.photoType'), 'error');
      return;
    }
    const size = asset.fileSize ?? Math.floor((asset.base64.length * 3) / 4);
    if (size > MAX_BYTES) {
      showToast(t('account.photoSize'), 'error');
      return;
    }
    const dataUrl = `data:${mime};base64,${asset.base64}`;
    const previous = preview;
    setPreview(dataUrl);
    try {
      await upload(dataUrl).unwrap();
      showToast(t('account.photoSaved'), 'success');
    } catch {
      setPreview(previous);
      showToast(t('account.photoFailed'), 'error');
    }
  };

  return (
    <View className="mt-4">
      <Text className="mb-1 font-semibold text-ink">{t('account.photoTitle')}</Text>
      <Text className="mb-2 text-sm text-muted">{t('account.photoText')}</Text>
      <View className="flex-row items-center gap-3 rounded-xl border border-dashed border-muted bg-surface p-3">
        <View className="size-11 items-center justify-center overflow-hidden rounded-full bg-background">
          {preview ? (
            <Image source={{ uri: preview }} style={{ width: 44, height: 44 }} contentFit="cover" />
          ) : (
            <Ionicons name="person-outline" size={22} color={colors.iconMuted} />
          )}
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-ink">{t('account.dragTitle')}</Text>
          <Text className="text-xs text-muted">{t('account.dragText')}</Text>
        </View>
        <Pressable
          onPress={pick}
          disabled={uploading}
          className={`rounded-lg bg-primary px-3 py-2 ${uploading ? 'opacity-50' : ''}`}
        >
          <Text className="text-sm font-semibold text-white">
            {uploading ? t('account.uploading') : t('account.upload')}
          </Text>
        </Pressable>
      </View>
      <Text className="mt-1 text-xs text-muted">{t('account.photoRules')}</Text>
    </View>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mt-4">
      <Text className="mb-1.5 font-semibold text-ink">{label}</Text>
      {children}
      {error ? <Text className="mt-1 text-sm text-primary">{error}</Text> : null}
      {hint ? <Text className="mt-1 text-xs text-muted">{hint}</Text> : null}
    </View>
  );
}
