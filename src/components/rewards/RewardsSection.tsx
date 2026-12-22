import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export function RewardsSection({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useTranslation('dashboard');
  return (
    <View className="gap-3 rounded-2xl border border-line bg-background p-4">
      <View>
        <Text className="text-lg font-bold text-ink">{title}</Text>
        <Text className="text-xs text-muted">{t('rewards.recentFirst')}</Text>
      </View>
      {children}
    </View>
  );
}
