import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/lib/theme';
import { useRouter } from 'expo-router';
import { LogoutButton } from '@/components/auth/LogoutButton';
import { useDeleteProfileMutation, useUpdateProfileMutation } from '@/redux/slices/ProfileSlice';
import type { Customer } from '@/types';
import { EMAIL_RE, errorMessage, type ShowToast } from './accountShared';
import { AvatarUpload } from './AvatarUpload';
import { Field } from './Field';

export function AccountForm({ customer, showToast }: { customer: Customer; showToast: ShowToast }) {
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
