import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Reward } from '@/types';
import { fmt, type TierWithNext } from './rewardsTypes';

export function NextRewardProgress({ points, tier, rewards }: { points: number; tier?: TierWithNext | null; rewards: Reward[] }) {
  const { t } = useTranslation('dashboard');

  let target: { label: string; at: number; pct: number } | null = null;
  if (tier?.next_tier) {
    target = { label: t('rewards.nextTier', { name: tier.next_tier.name }), at: tier.next_tier.min_points, pct: tier.progress_percentage };
  } else if (rewards.length) {
    const reward = rewards.find((r) => r.points_cost > points) ?? rewards[rewards.length - 1];
    target = { label: reward.name, at: reward.points_cost, pct: reward.points_cost ? (points / reward.points_cost) * 100 : 100 };
  }
  if (!target) return null;

  const away = Math.max(0, target.at - points);
  const pct = Math.min(100, Math.max(0, target.pct));

  return (
    <View className="rounded-2xl border border-line bg-background p-4">
      <Text className="text-sm text-ink">
        {t('rewards.next')} <Text className="font-bold text-primary">{target.label}</Text>
      </Text>
      <View className="mt-3 h-2 overflow-hidden rounded-full bg-line">
        <View className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </View>
      <Text className="mt-2 text-xs text-muted">
        {away ? t('rewards.away', { away: fmt(away), at: fmt(target.at) }) : t('rewards.unlocked')}
      </Text>
    </View>
  );
}
