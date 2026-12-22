import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';
import { fmt } from './rewardsTypes';

export function PointsCard({ points }: { points: number }) {
  const { t } = useTranslation('dashboard');
  const colors = useThemeColors();
  return (
    <View className="rounded-2xl bg-ink p-5">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-background/80">{t('rewards.available')}</Text>
        <Ionicons name="gift-outline" size={22} color={colors.background} />
      </View>
      <Text className="mt-2 text-3xl font-bold text-background">
        {fmt(points)} <Text className="text-base font-medium">{t('rewards.pts')}</Text>
      </Text>
      <Text className="mt-2 text-sm text-background/80">{t('rewards.tagline')}</Text>
    </View>
  );
}
