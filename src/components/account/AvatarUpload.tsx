import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/lib/theme';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useUpdateProfileAvatarMutation } from '@/redux/slices/ProfileSlice';
import { MAX_BYTES, TYPES, type ShowToast } from './accountShared';

export function AvatarUpload({ avatarUrl, showToast }: { avatarUrl: string | null; showToast: ShowToast }) {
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
