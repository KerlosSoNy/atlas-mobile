import { useMemo } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import {
  useGetCustomerTierQuery,
  useGetLoyaltyTransactionsQuery,
  useGetRewardsQuery,
} from '@/redux/slices/CustomerSlice';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import { useThemeColors } from '@/lib/theme';
import { NextRewardProgress } from '@/components/rewards/NextRewardProgress';
import { PointsActivity } from '@/components/rewards/PointsActivity';
import { PointsCard } from '@/components/rewards/PointsCard';
import { RewardsActivity } from '@/components/rewards/RewardsActivity';
import type { Coupon, GiftCard, TierWithNext } from '@/components/rewards/rewardsTypes';

/** My Rewards: copy of the web `(dashboard)/profile/rewards` page (`components/dashboard/rewards.tsx`). */
export default function RewardsScreen() {
  const { t } = useTranslation('dashboard');
  return (
    <SignedInScreen title={t('rewards.title')}>
      <RewardsContent />
    </SignedInScreen>
  );
}

function RewardsContent() {
  const colors = useThemeColors();
  const signedIn = useIsSignedIn();
  const skip = signedIn !== true;

  const profile = useGetProfileQuery(undefined, { skip });
  const tier = useGetCustomerTierQuery(undefined, { skip });
  const txs = useGetLoyaltyTransactionsQuery(undefined, { skip });
  const rewards = useGetRewardsQuery(undefined, { skip });

  const points = (profile.data?.customer as { loyalty_points?: number } | undefined)?.loyalty_points ?? 0;
  const transactions = useMemo(() => txs.data ?? [], [txs.data]);

  const coupons = useMemo<Coupon[]>(
    () =>
      transactions
        .filter((tx) => tx.gift_card)
        .map((tx) => {
          const card = tx.gift_card as GiftCard;
          return {
            id: tx.id,
            title: card.name,
            code: card.code,
            validUntil: card.expires_at,
            active: card.status === 'active' && !card.is_fully_used,
          };
        }),
    [transactions],
  );

  const loading = profile.isLoading || txs.isLoading;
  const refreshing = profile.isFetching || txs.isFetching || tier.isFetching || rewards.isFetching;
  const refresh = () => {
    profile.refetch();
    txs.refetch();
    tier.refetch();
    rewards.refetch();
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerClassName="gap-4 p-4 pb-10"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
    >
      <PointsCard points={points} />
      <NextRewardProgress points={points} tier={tier.data as TierWithNext | null | undefined} rewards={rewards.data ?? []} />
      <PointsActivity transactions={transactions} />
      <RewardsActivity coupons={coupons} />
    </ScrollView>
  );
}
