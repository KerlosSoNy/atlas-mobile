import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

/** Back button + title row for screens pushed on top of the tabs (same look as the cart). */
export function BackHeader({ title }: { title: string }) {
  const { t } = useTranslation('nav');
  const router = useRouter();
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View className="flex-row items-center gap-3 px-4 py-2">
      <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={back} className="h-10 w-10 items-center justify-center rounded-full bg-surface">
        <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
      </Pressable>
      <Text className="flex-1 text-lg font-bold text-ink">{title}</Text>
    </View>
  );
}
